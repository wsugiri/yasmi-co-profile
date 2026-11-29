import { Router } from 'express';
import { ROLES, requireAdminRoles } from '../middleware/adminAuth.js';
import { store, appendAuditLog } from '../data/store.js';

const router = Router();
const RESERVED_SLUGS = ['admin', 'api', 'login', 'assets', 'berita'];

/* ================= PUBLIC READ-ONLY & GUEST CHECKOUT ================= */
router.get('/public/site-config', (_req, res) => {
  res.json({ data: store.siteSettings });
});

router.get('/public/navigation', (_req, res) => {
  const visible = store.menus
    .filter((m) => m.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);
  res.json({ data: visible });
});

router.get('/public/pages/:slug', (req, res) => {
  const page = store.pages.find((p) => p.slug === req.params.slug && p.status === 'PUBLISHED');
  if (!page) return res.status(404).json({ error: 'PAGE_NOT_FOUND' });
  res.json({ data: page });
});

router.get('/public/articles', (_req, res) => {
  res.json({ data: store.articles.filter((a) => a.status === 'PUBLISHED') });
});

router.get('/public/voting/leaderboard', (_req, res) => {
  res.json({ data: store.contestants });
});

router.post('/public/voting/orders', (req, res) => {
  const { contestant_id, voter_name, voter_whatsapp, voter_email, vote_qty = 1, payment_method = 'QRIS' } = req.body;
  const contestant = store.contestants.find((c) => c.id === contestant_id);
  if (!contestant) return res.status(404).json({ error: 'CONTESTANT_NOT_FOUND' });

  const qty = Math.max(1, Math.min(10000, Number(vote_qty)));
  const unitPrice = 5000;
  const adminFee = Math.round(qty * unitPrice * 0.007);
  const order = {
    id: `ord_${Date.now()}`,
    order_code: `VOTE-202611-${String(Math.floor(100000 + Math.random() * 899999))}`,
    contestant_id,
    voter_name,
    voter_whatsapp,
    voter_email,
    vote_qty: qty,
    unit_price: unitPrice,
    admin_fee: adminFee,
    total_amount: qty * unitPrice + adminFee,
    payment_method,
    status: 'PENDING_PAYMENT',
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
  store.voteOrders.unshift(order);
  res.status(201).json({ data: order });
});

/* ================= IDEMPOTENT PAYMENT GATEWAY WEBHOOK ================= */
router.post('/webhooks/payment', (req, res) => {
  const { order_code, status } = req.body;
  const order = store.voteOrders.find((o) => o.order_code === order_code);
  if (!order) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });

  // Strict Idempotency: ignore duplicate PAID webhooks
  if (order.status === 'PAID') {
    return res.json({ status: 'ALREADY_PROCESSED', order_code });
  }
  if (status === 'PAID') {
    order.status = 'PAID';
    order.paid_at = new Date().toISOString();
    const contestant = store.contestants.find((c) => c.id === order.contestant_id);
    if (contestant) contestant.total_votes += order.vote_qty;
    appendAuditLog('pg_webhook', 'VOTE_ORDER_PAID', 'trx_vote_orders', order.order_code);
  }
  res.json({ status: 'OK', data: order });
});

/* ================= PROTECTED /ADMIN CMS ENDPOINTS ================= */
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
