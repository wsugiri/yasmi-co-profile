/**
 * Frontend RBAC for /admin Backoffice CMS
 * Reference: apps/yasmi-co-profile/00-actors-and-rbac.md
 */

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  EDITOR_REDAKSI: 'EDITOR_REDAKSI',
  EVENT_FINANCE: 'EVENT_FINANCE',
};

export const ADMIN_NAV_ITEMS = [
  { label: '📊 Dashboard Ringkasan', path: '/admin/dashboard', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI, ROLES.EVENT_FINANCE] },
  { label: '🧩 Halaman & Section Builder', path: '/admin/pages', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: '🧭 Menu & Anti-Wrap Header', path: '/admin/menus', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: '🎨 Tema, Ticker & Redaksi', path: '/admin/appearance', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: '📰 Edisi Cover & Artikel', path: '/admin/articles', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: '💳 Transaksi Vote & PG', path: '/admin/voting/orders', roles: [ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE] },
  { label: '📜 Immutable Audit Log', path: '/admin/audit-logs', roles: [ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE] },
];
