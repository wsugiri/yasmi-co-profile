import { Router } from 'express';
import { ROLES, requireAdminRoles } from '../middleware/adminAuth.js';
import { store, appendAuditLog } from '../data/store.js';
import publicRoutes from './public.routes.js';

const router = Router();
const RESERVED_SLUGS = ['admin', 'api', 'login', 'assets', 'berita'];

/* ================= 100% MYSQL PUBLIC & WEBHOOK ROUTES ================= */
router.use(publicRoutes);

/* ================= PROTECTED /ADMIN CMS ENDPOINTS (PHASE 1 NEXT) ================= */
router.put(
  '/admin/menus',
  requireAdminRoles(ROLES.SUPER_ADMIN),
  (req, res) => {
    const { menus = [] } = req.body;
    for (const item of menus) {
      if (item.location === 'HEADER' && String(item.label || '').length > 24) {
        return res.status(400).json({ error: 'LABEL_TOO_LONG', message: 'Label menu HEADER maksimal 24 karakter agar anti-wrap.' });
      }
    }
    store.menus = menus;
    appendAuditLog(req.auth.userId, 'UPDATE_MENUS', 'mst_menus');
    res.json({ data: store.menus });
  }
);

router.put(
  '/admin/appearance',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  (req, res) => {
    const patch = req.body;
    if (req.auth.role !== ROLES.SUPER_ADMIN && patch.theme_tokens_json) {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'Hanya SUPER_ADMIN dapat mengubah tema warna global.' });
    }
    store.siteSettings = { ...store.siteSettings, ...patch };
    appendAuditLog(req.auth.userId, 'UPDATE_APPEARANCE', 'mst_site_settings');
    res.json({ data: store.siteSettings });
  }
);

router.post(
  '/admin/pages',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  (req, res) => {
    const { title, slug, sections = [] } = req.body;
    if (!slug || RESERVED_SLUGS.includes(slug)) {
      return res.status(400).json({ error: 'RESERVED_OR_INVALID_SLUG' });
    }
    const page = { id: `pg_${Date.now()}`, title, slug, is_homepage: false, status: 'PUBLISHED', sections };
    store.pages.push(page);
    appendAuditLog(req.auth.userId, 'CREATE_PAGE', 'mst_pages', page.id);
    res.status(201).json({ data: page });
  }
);

router.get(
  '/admin/voting/orders',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  (_req, res) => {
    res.json({ data: store.voteOrders });
  }
);

router.get(
  '/admin/audit-logs',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  (req, res) => {
    const logs = req.auth.role === ROLES.EVENT_FINANCE
      ? store.auditLogs.filter((l) => l.target_entity === 'trx_vote_orders')
      : store.auditLogs;
    res.json({ data: logs });
  }
);

export default router;
