import jwt from 'jsonwebtoken';

/**
 * /admin JWT Authentication & 3-Role RBAC Middleware
 * Reference: apps/yasmi-co-profile/00-actors-and-rbac.md
 */
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  EDITOR_REDAKSI: 'EDITOR_REDAKSI',
  EVENT_FINANCE: 'EVENT_FINANCE',
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
}

export function signAdminToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '12h' }
  );
}

export function attachAdminAuthContext(req, _res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    try {
      const payload = jwt.verify(token, getJwtSecret());
      req.auth = {
        userId: payload.userId,
        email: payload.email,
        fullName: payload.fullName,
        role: payload.role,
      };
      return next();
    } catch {
      req.auth = null;
      return next();
    }
  }
  req.auth = null;
  next();
}

export function requireAdminRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Sesi login tidak valid atau kedaluwarsa. Silakan login di /admin/login.',
      });
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Role ${req.auth.role} tidak memiliki izin akses ke endpoint ini.`,
      });
    }
    next();
  };
}
