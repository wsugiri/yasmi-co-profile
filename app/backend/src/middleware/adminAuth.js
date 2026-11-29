/**
 * /admin Authentication & 3-Role RBAC Middleware
 * Reference: apps/yasmi-co-profile/00-actors-and-rbac.md
 */

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  EDITOR_REDAKSI: 'EDITOR_REDAKSI',
  EVENT_FINANCE: 'EVENT_FINANCE',
};

export function attachAdminAuthContext(req, _res, next) {
  const role = req.headers['x-admin-role'] || null;
  const userId = req.headers['x-admin-user-id'] || null;
  req.auth = role ? { userId: userId || 'usr_super_admin', role } : null;
  next();
}

export function requireAdminRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Login di /admin/login diperlukan untuk mengakses endpoint ini.',
      });
    }
    if (!allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Role ${req.auth.role} tidak memiliki izin akses ke endpoint ini.`,
      });
    }
    next();
  };
}
