# 📖 Majalah MODEL Indonesia (YAPMI) — Implementation Skeleton (Node.js + Mantine UI)

Skeleton kode untuk mengimplementasikan cetak biru **[Majalah MODEL Indonesia (YAPMI)](../index.md)** dengan stack:
- **Backend (`backend/`):** Node.js (ESM) + Express + RBAC `/admin` 3 Peran (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`) + Idempotent Paid Voting Webhook + Immutable Audit Log + AWS Lambda Handler (`src/lambda.js` via `serverless-http`).
- **Frontend (`frontend/`):** React + Vite + **Mantine UI v9** dengan tema **Editorial Magazine** (`#0B6FE0`, `#D8F75A`, `#0E0E10`) dan arsitektur **2-Cangkang (`Shell A` & `Shell B`)**:
  - **Shell A (`ShellAPublicPortal`):** Portal Publik Multi-Page dengan **Single-Row Anti-Wrap Horizontal Navbar** (`Priority+ Overflow "Lainnya ▾"` + `is_pinned` + Mobile Drawer).
  - **Shell B (`ShellBAdminCms`):** Backoffice CMS `/admin` wajib login (`/admin/login`) terfilter sesuai RBAC.

## 🚀 Cara Menjalankan (Local Development)

1. **Install dependencies** dari folder `apps/yasmi-co-profile/app`:
   ```bash
   npm install
   ```
2. **Jalankan Backend & Frontend bersamaan** (API port `4002` + Mantine FE port `5002`):
   ```bash
   npm run dev
   ```
   *(Atau jalankan terpisah: `npm run dev:backend` dan `npm run dev:frontend`.)*
3. **Coba Routes di Browser:**
   - **Portal Publik Beranda:** `http://localhost:5002/`
   - **Portal Publik Multi-Page:** `http://localhost:5002/cover`, `/berita`, `/vote`, `/itm`, `/academy`, `/tentang`
   - **Login CMS Backoffice:** `http://localhost:5002/admin/login`
   - **CMS Menu & Page Builder:** `http://localhost:5002/admin/menus`, `/admin/pages`, `/admin/voting/orders`
