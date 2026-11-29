#!/bin/bash
set -e

# Set AWS defaults
export AWS_DEFAULT_REGION=${AWS_REGION:-ap-southeast-1}
export AWS_REGION=${AWS_REGION:-ap-southeast-1}
BUCKET_NAME=${BUCKET_NAME:-warsoo-tech}
APP_NAME=${APP_NAME:-yasmi-co-profile}
ROLE_NAME=${ROLE_NAME:-lambda-executor}
RUNTIME=${RUNTIME:-nodejs22.x}

TIMESTAMP=$(date +"%Y%m%d-%H%M")

# Detect environment stage from branch
if [ "$CI_COMMIT_BRANCH" == "master" ] || [ "$CI_COMMIT_BRANCH" == "main" ]; then
  ENV_STAGE="prod"
elif [ "$CI_COMMIT_BRANCH" == "staging" ]; then
  ENV_STAGE="staging"
elif [ "$CI_COMMIT_BRANCH" == "development" ] || [ "$CI_COMMIT_BRANCH" == "dev" ]; then
  ENV_STAGE="dev"
else
  echo "Unsupported branch: ${CI_COMMIT_BRANCH:-<unset>}. Deployment skipped."
  exit 0
fi

LAMBDA_ZIP="function.zip"
LAMBDA_NAME="${APP_NAME}-${ENV_STAGE}"
LAMBDA_KEY="deploy/lambdas/${LAMBDA_NAME}/${TIMESTAMP}/${LAMBDA_ZIP}"
LAMBDA_PATH="s3://${BUCKET_NAME}/${LAMBDA_KEY}"

LAYER_ZIP="layer.zip"
LAYER_NAME="${LAMBDA_NAME}-layer"
LAYER_KEY="deploy/layers/${LAYER_NAME}/${TIMESTAMP}/${LAYER_ZIP}"
LAYER_PATH="s3://${BUCKET_NAME}/${LAYER_KEY}"
LAYER_PKGS="s3://${BUCKET_NAME}/deploy/layers/${LAYER_NAME}/package.json"

STATIC_PATH="s3://${BUCKET_NAME}/static/${LAMBDA_NAME}"
CONTENT_ASSETS_PATH="${STATIC_PATH}/content/assets"

echo "------------------------------------------------"
echo "Environment Stage : ${ENV_STAGE}"
echo "Application Name  : ${LAMBDA_NAME}"
echo "S3 Static Target  : ${STATIC_PATH}"
echo "S3 Content Target : ${CONTENT_ASSETS_PATH}"
echo "------------------------------------------------"

# Detect OS and install CLI dependencies if necessary (GitLab Runner)
os=$(uname -s)
if [[ "$os" != CYGWIN* && "$os" != MINGW* && "$os" != Darwin* ]]; then
  command -v zip >/dev/null 2>&1 || { echo "Installing zip and unzip..."; apt-get update && apt-get install -y zip unzip jq curl; }
  command -v jq >/dev/null 2>&1 || { echo "Installing jq..."; apt-get update && apt-get install -y jq; }

  if ! command -v aws &> /dev/null; then
    echo "Installing AWS CLI..."
    curl -s "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
    unzip -q awscliv2.zip
    ./aws/install > /dev/null
    rm -rf awscliv2.zip aws
  fi
fi

# 1. Fetch environment configs from S3
echo ">> Fetching configurations from S3..."
aws s3 cp "s3://${BUCKET_NAME}/config/${APP_NAME}/${ENV_STAGE}.env" "./app/backend/.env" --quiet || touch ./app/backend/.env
aws s3 cp "s3://${BUCKET_NAME}/config/${APP_NAME}/${ENV_STAGE}.client.env" "./app/frontend/.env" --quiet || touch ./app/frontend/.env

# 2. Compute auto-incrementing App Version (Single Source of Truth: app/package.json Major.Minor + GitLab CI_PIPELINE_IID)
BASE_VERSION=$(jq -r '.version // empty' app/package.json)
if [ -z "$BASE_VERSION" ]; then
  BASE_VERSION=$(jq -r '.version // "1.0.0"' app/frontend/package.json)
fi
BASE_MAJOR=$(echo "$BASE_VERSION" | awk -F. '{print $1}')
BASE_MINOR=$(echo "$BASE_VERSION" | awk -F. '{print $2}')
BASE_PATCH=$(echo "$BASE_VERSION" | awk -F. '{print $3}')
if [ -n "${CI_PIPELINE_IID:-}" ]; then
  APP_REVISION="${CI_PIPELINE_IID}"
else
  APP_REVISION="${BASE_PATCH:-0}"
fi
APP_VERSION="v${BASE_MAJOR}.${BASE_MINOR}.${APP_REVISION}"
export VITE_APP_VERSION="$APP_VERSION"
export VITE_APP_REVISION="$APP_REVISION"
export VITE_APP_COMMIT="${CI_COMMIT_SHORT_SHA:-}"
export VITE_APP_BUILD_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
export VITE_APP_ENV="$ENV_STAGE"

echo ">> Building Majalah MODEL Indonesia (YAPMI) frontend (Vite + Mantine v9) — Version: ${APP_VERSION}..."
cd app
npm install --no-audit --no-fund --legacy-peer-deps
npm run migrate || echo "Warning: Auto-migration skipped or failed, continuing..."
npm run build:frontend
cd ..

# 3. Prepare Lambda function package (WITHOUT frontend dist static assets or content/assets)
echo ">> Preparing Lambda deployment package..."
mkdir -p ./app/backend/src/views
cp ./app/frontend/dist/index.html ./app/backend/src/views/index.html
[ -f ./app/frontend/dist/sw.js ] && cp ./app/frontend/dist/sw.js ./app/backend/src/views/sw.js
[ -f ./app/frontend/dist/manifest.webmanifest ] && cp ./app/frontend/dist/manifest.webmanifest ./app/backend/src/views/manifest.webmanifest
[ -f ./app/frontend/dist/version.json ] && cp ./app/frontend/dist/version.json ./app/backend/src/views/version.json

rm -f "$LAMBDA_ZIP"
(
  cd app/backend
  zip -rq "../../${LAMBDA_ZIP}" src package.json .env -x "node_modules/*"
)
aws s3 cp "$LAMBDA_ZIP" "$LAMBDA_PATH"
echo "Function code uploaded to ${LAMBDA_PATH}"

# 4. Check & build Lambda Layer ONLY when backend dependencies change
echo ">> Checking app/backend/package.json dependencies for Lambda Layer..."
aws s3 cp "$LAYER_PKGS" remote-package.json --quiet || echo "{}" > remote-package.json
local_dependencies=$(jq -S '.dependencies // {}' < app/backend/package.json)
remote_dependencies=$(jq -S '.dependencies // {}' < remote-package.json)

LAYER_VERSION_ARN=$(aws lambda list-layer-versions --layer-name "$LAYER_NAME" --query 'LayerVersions[0].LayerVersionArn' --region "$AWS_REGION" --output text 2>/dev/null || echo "None")

if [[ "$local_dependencies" == "$remote_dependencies" && -n "$LAYER_VERSION_ARN" && "$LAYER_VERSION_ARN" != "None" && "$LAYER_VERSION_ARN" != "null" ]]; then
  echo "Dependencies are identical. Reusing existing layer: ${LAYER_VERSION_ARN}"
else
  echo "Dependencies changed or layer not found. Building clean production Lambda Layer..."
  rm -rf layer "$LAYER_ZIP"
  mkdir -p layer/nodejs
  cp app/backend/package.json layer/nodejs/package.json
  (
    cd layer/nodejs
    npm install --omit=dev --no-audit --no-fund
  )
  (
    cd layer
    zip -rq "../${LAYER_ZIP}" nodejs
  )

  echo ">> Uploading layer zip to S3..."
  aws s3 cp "$LAYER_ZIP" "$LAYER_PATH"
  aws s3 cp app/backend/package.json "$LAYER_PKGS"

  LAYER_VERSION_ARN=$(aws lambda publish-layer-version \
    --layer-name "$LAYER_NAME" \
    --content S3Bucket="$BUCKET_NAME",S3Key="$LAYER_KEY" \
    --compatible-runtimes "$RUNTIME" \
    --query 'LayerVersionArn' \
    --region "$AWS_REGION" \
    --output text)
fi

echo "LAYER ARN: ${LAYER_VERSION_ARN}"

# 5. Resolve IAM Execution Role ARN
ROLE_ARN=$(aws iam get-role --role-name "$ROLE_NAME" --query 'Role.Arn' --output text)
echo "ROLE ARN: ${ROLE_ARN}"

# 6. Create or Update Lambda Function
if ! aws lambda get-function --function-name "$LAMBDA_NAME" > /dev/null 2>&1; then
  echo "Function ${LAMBDA_NAME} not found. Creating new Lambda function..."
  aws lambda create-function \
    --function-name "$LAMBDA_NAME" \
    --runtime "$RUNTIME" \
    --role "$ROLE_ARN" \
    --handler src/lambda.handler \
    --code S3Bucket="$BUCKET_NAME",S3Key="$LAMBDA_KEY" \
    --description "Majalah MODEL Indonesia (YAPMI) — Editorial Multi-Page CMS & Paid Voting API" \
    --timeout 15 \
    --memory-size 512 \
    --region "$AWS_REGION" \
    --layers "$LAYER_VERSION_ARN"
else
  echo "Updating existing Lambda function code..."
  aws lambda update-function-code --function-name "$LAMBDA_NAME" --s3-bucket "$BUCKET_NAME" --s3-key "$LAMBDA_KEY"

  echo "Waiting for Lambda code update to complete..."
  aws lambda wait function-updated --function-name "$LAMBDA_NAME"

  echo "Updating Lambda function configuration (layer, handler, memory, timeout)..."
  aws lambda update-function-configuration \
    --function-name "$LAMBDA_NAME" \
    --handler src/lambda.handler \
    --layers "$LAYER_VERSION_ARN" \
    --timeout 15 \
    --memory-size 512
fi

# 7. Sync static Vite frontend build to S3 static bucket (preserving content/assets/)
echo ">> Syncing static frontend assets to S3 (${STATIC_PATH})..."
aws s3 sync ./app/frontend/dist/ "$STATIC_PATH" \
  --exclude "content/assets/*" \
  --acl public-read \
  --delete

# 8. Sync editorial content assets (photos & audio) separately to S3 with long cache
if [ -d "./content/assets" ]; then
  echo ">> Syncing content assets to S3 (${CONTENT_ASSETS_PATH})..."
  aws s3 sync ./content/assets/ "$CONTENT_ASSETS_PATH" \
    --acl public-read \
    --cache-control "public, max-age=31536000, immutable"
fi

echo ">> Majalah MODEL Indonesia (YAPMI) deployment (${ENV_STAGE}) finished successfully!"
