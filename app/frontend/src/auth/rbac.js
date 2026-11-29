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
  { label: 'Dashboard Ringkasan', path: '/admin/dashboard', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI, ROLES.EVENT_FINANCE] },
  { label: 'Tema, Musik & Ticker', path: '/admin/appearance', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Menu & Anti-Wrap Header', path: '/admin/menus', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Halaman & Section Builder', path: '/admin/pages', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Arsip Sampul Cover', path: '/admin/covers', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Portal Berita & Artikel', path: '/admin/articles', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Event, Video & Academy', path: '/admin/programs', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Paid Voting & Rekonsiliasi', path: '/admin/voting/orders', roles: [ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE] },
  { label: 'Mitra & Newsletter', path: '/admin/sponsorship', roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI] },
  { label: 'Immutable Audit Log', path: '/admin/audit-logs', roles: [ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE] },
];
