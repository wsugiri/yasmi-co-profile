import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getDbPool } from '../db/pool.js';
import { ROLES, requireAdminRoles, signAdminToken } from '../middleware/adminAuth.js';

const router = Router();

function parseJsonField(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

async function writeAuditLog(connOrPool, actorUserId, actionName, targetEntity, targetId = null, payload = null) {
  await connOrPool.query(
    `INSERT INTO log_audit_trails (id, actor_user_id, action_name, target_entity, target_id, payload_json)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      `aud_${crypto.randomBytes(8).toString('hex')}`,
      actorUserId,
      actionName,
      targetEntity,
      targetId,
      payload ? JSON.stringify(payload) : null,
    ]
  );
}

/* ================= 1. AUTHENTICATION (/api/admin/auth/*) ================= */
router.post('/admin/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'INVALID_CREDENTIALS', message: 'Email dan kata sandi wajib diisi.' });
    }

    const pool = getDbPool();
    const [rows] = await pool.query(
      `SELECT id, full_name, email, password_hash, role, is_active FROM mst_users WHERE email = ? LIMIT 1`,
      [email]
    );
    const user = rows[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Akun tidak ditemukan atau nonaktif.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Email atau kata sandi salah.' });
    }

    await pool.query(`UPDATE mst_users SET last_login_at = NOW() WHERE id = ?`, [user.id]);
    await writeAuditLog(pool, user.id, 'ADMIN_LOGIN', 'mst_users', user.id, { role: user.role });

    const token = signAdminToken(user);
    res.json({
      data: {
        token,
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'AUTH_ERROR', message: err.message });
  }
});

router.get('/admin/auth/me', requireAdminRoles(), (req, res) => {
  res.json({ data: req.auth });
});

/* ================= 2. DASHBOARD KPI SUMMARY ================= */
router.get(
  '/admin/dashboard',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI, ROLES.EVENT_FINANCE),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [
        [[pagesCount]],
        [[articlesCount]],
        [[votesAgg]],
        [[ordersAgg]],
        [[subsCount]],
        [recentAudits],
      ] = await Promise.all([
        pool.query(`SELECT COUNT(*) AS total FROM mst_pages WHERE status = 'PUBLISHED'`),
        pool.query(`SELECT COUNT(*) AS total FROM trx_articles WHERE status = 'PUBLISHED'`),
        pool.query(`SELECT COALESCE(SUM(total_votes), 0) AS total_votes, COUNT(*) AS total_contestants FROM mst_contestants WHERE is_active = 1`),
        pool.query(`SELECT COUNT(*) AS paid_orders, COALESCE(SUM(total_amount), 0) AS gross_idr FROM trx_vote_orders WHERE status = 'PAID'`),
        pool.query(`SELECT COUNT(*) AS total FROM trx_newsletter_subscribers`),
        pool.query(`SELECT id, actor_user_id, action_name, target_entity, target_id, created_at FROM log_audit_trails ORDER BY created_at DESC LIMIT 8`),
      ]);

      res.json({
        data: {
          published_pages: Number(pagesCount.total || 0),
          published_articles: Number(articlesCount.total || 0),
          total_votes: Number(votesAgg.total_votes || 0),
          total_contestants: Number(votesAgg.total_contestants || 0),
          paid_orders: Number(ordersAgg.paid_orders || 0),
          gross_idr: Number(ordersAgg.gross_idr || 0),
          newsletter_subscribers: Number(subsCount.total || 0),
          recent_audits: recentAudits,
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

/* ================= 3. MODULE 1: SITE APPEARANCE, MUSIC, TICKER & REDAKSI ================= */
router.get(
  '/admin/appearance',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT * FROM mst_site_settings WHERE id = 1 LIMIT 1`);
      const row = rows[0];
      if (!row) return res.status(404).json({ error: 'NOT_FOUND' });
      res.json({
        data: {
          ...row,
          theme_tokens_json: parseJsonField(row.theme_tokens_json, {}),
          tickers_json: parseJsonField(row.tickers_json, []),
          redaksi_json: parseJsonField(row.redaksi_json, []),
          contact_json: parseJsonField(row.contact_json, {}),
          music_json: parseJsonField(row.music_json, {
            enabled: true,
            autoplay: true,
            audio_url: '/assets/lagu-itm-yapmi.mp3',
            title: 'Lagu Resmi ITM YAPMI',
            ring_label: 'MODEL · INDONESIA · YAPMI · ',
            volume: 0.45,
          }),
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/appearance',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const patch = req.body || {};
      if (req.auth.role !== ROLES.SUPER_ADMIN && patch.theme_tokens_json) {
        return res.status(403).json({
          error: 'FORBIDDEN',
          message: 'Hanya SUPER_ADMIN yang dapat mengubah palet tema warna global.',
        });
      }

      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT * FROM mst_site_settings WHERE id = 1 LIMIT 1`);
      const current = rows[0];
      if (!current) return res.status(404).json({ error: 'NOT_FOUND' });

      const nextSiteName = patch.site_name ?? current.site_name;
      const nextTagline = patch.tagline ?? current.tagline;
      const nextStamp = patch.stamp_label ?? current.stamp_label;
      const nextCtaLabel = patch.header_cta_label ?? current.header_cta_label;
      const nextCtaUrl = patch.header_cta_url ?? current.header_cta_url;
      const nextTheme = patch.theme_tokens_json ?? parseJsonField(current.theme_tokens_json, {});
      const nextTickers = patch.tickers_json ?? parseJsonField(current.tickers_json, []);
      const nextRedaksi = patch.redaksi_json ?? parseJsonField(current.redaksi_json, []);
      const nextContact = patch.contact_json ?? parseJsonField(current.contact_json, {});
      const nextMusic = patch.music_json ?? parseJsonField(current.music_json, {});

      await pool.query(
        `UPDATE mst_site_settings
         SET site_name = ?, tagline = ?, stamp_label = ?, header_cta_label = ?, header_cta_url = ?,
             theme_tokens_json = ?, tickers_json = ?, redaksi_json = ?, contact_json = ?, music_json = ?
         WHERE id = 1`,
        [
          nextSiteName,
          nextTagline,
          nextStamp,
          nextCtaLabel,
          nextCtaUrl,
          JSON.stringify(nextTheme),
          JSON.stringify(nextTickers),
          JSON.stringify(nextRedaksi),
          JSON.stringify(nextContact),
          JSON.stringify(nextMusic),
        ]
      );

      await writeAuditLog(pool, req.auth.userId, 'UPDATE_APPEARANCE', 'mst_site_settings', '1', {
        updated_keys: Object.keys(patch),
      });

      res.json({
        data: {
          site_name: nextSiteName,
          tagline: nextTagline,
          stamp_label: nextStamp,
          header_cta_label: nextCtaLabel,
          header_cta_url: nextCtaUrl,
          theme_tokens_json: nextTheme,
          tickers_json: nextTickers,
          redaksi_json: nextRedaksi,
          contact_json: nextContact,
          music_json: nextMusic,
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

/* ================= 4. MODULE 1: DYNAMIC 2-LEVEL ANTI-WRAP MENU MANAGER ================= */
router.get(
  '/admin/menus',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT * FROM mst_menus ORDER BY parent_id IS NOT NULL, sort_order ASC`);
      res.json({
        data: rows.map((m) => ({
          ...m,
          is_pinned: Boolean(m.is_pinned),
          is_visible: Boolean(m.is_visible),
        })),
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/menus',
  requireAdminRoles(ROLES.SUPER_ADMIN),
  async (req, res) => {
    const menus = Array.isArray(req.body?.menus) ? req.body.menus : [];
    const byId = new Map(menus.map((m) => [m.id, m]));

    for (const item of menus) {
      const loc = item.location || 'HEADER';
      const label = String(item.label || '').trim();
      if (!label) {
        return res.status(400).json({ error: 'EMPTY_LABEL', message: 'Label menu tidak boleh kosong.' });
      }
      if (loc === 'HEADER' && !item.parent_id && label.length > 24) {
        return res.status(400).json({
          error: 'LABEL_TOO_LONG',
          message: `Label menu HEADER "${label}" melebihi 24 karakter (aturan anti-wrap).`,
        });
      }
      if (item.parent_id) {
        const parent = byId.get(item.parent_id);
        if (parent && parent.parent_id) {
          return res.status(400).json({
            error: 'MAX_DEPTH_EXCEEDED',
            message: 'Kedalaman menu HEADER maksimal 2 level (Induk → Submenu).',
          });
        }
      }
    }

    const pool = getDbPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(`DELETE FROM mst_menus WHERE location = 'HEADER'`);

      for (let idx = 0; idx < menus.length; idx++) {
        const m = menus[idx];
        const id = m.id || `m_${crypto.randomBytes(5).toString('hex')}`;
        await conn.query(
          `INSERT INTO mst_menus (id, location, parent_id, label, link_type, target_url, is_pinned, sort_order, is_visible)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            m.location || 'HEADER',
            m.parent_id || null,
            String(m.label).trim(),
            m.link_type || 'INTERNAL_PAGE',
            String(m.target_url || '/').trim(),
            m.is_pinned ? 1 : 0,
            Number.isFinite(Number(m.sort_order)) ? Number(m.sort_order) : idx + 1,
            m.is_visible === false ? 0 : 1,
          ]
        );
      }

      await writeAuditLog(conn, req.auth.userId, 'UPDATE_MENUS', 'mst_menus', 'HEADER', {
        count: menus.length,
      });
      await conn.commit();

      const [updated] = await pool.query(`SELECT * FROM mst_menus ORDER BY parent_id IS NOT NULL, sort_order ASC`);
      res.json({
        data: updated.map((m) => ({
          ...m,
          is_pinned: Boolean(m.is_pinned),
          is_visible: Boolean(m.is_visible),
        })),
      });
    } catch (err) {
      await conn.rollback();
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    } finally {
      conn.release();
    }
  }
);

/* ================= 5. MODULE 3: EDITORIAL ARTICLES CRUD (MYSQL) ================= */
router.get(
  '/admin/articles',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [[articles], [categories]] = await Promise.all([
        pool.query(`
          SELECT a.*, c.name AS category_name
          FROM trx_articles a
          JOIN mst_categories c ON c.id = a.category_id
          ORDER BY a.published_at DESC, a.created_at DESC
        `),
        pool.query(`SELECT id, name, slug FROM mst_categories ORDER BY sort_order ASC`),
      ]);
      res.json({
        data: {
          articles: articles.map((a) => ({
            ...a,
            is_headline: Boolean(a.is_headline),
            credits_json: parseJsonField(a.credits_json, {}),
          })),
          categories,
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/articles',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const {
        category_id,
        title,
        slug,
        excerpt,
        body,
        cover_image_url = '/assets/fashion-tren-remaja.jpg',
        author_name = req.auth.fullName || 'Redaksi MODEL',
        read_time_label = '4 mnt baca',
        credits_json = {},
        is_headline = false,
        status = 'PUBLISHED',
      } = req.body || {};

      const cleanTitle = String(title || '').trim();
      const cleanSlug = String(slug || cleanTitle)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      if (!cleanTitle || !cleanSlug || !category_id || !String(excerpt || '').trim() || !String(body || '').trim()) {
        return res.status(400).json({
          error: 'INVALID_INPUT',
          message: 'Judul, slug, rubrik, ringkasan, dan isi berita wajib diisi.',
        });
      }

      const allowedStatus = ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : 'DRAFT';
      const id = `art_${crypto.randomBytes(6).toString('hex')}`;
      const pool = getDbPool();

      if (is_headline) {
        await pool.query(`UPDATE trx_articles SET is_headline = 0`);
      }

      await pool.query(
        `INSERT INTO trx_articles
          (id, category_id, title, slug, excerpt, body, cover_image_url, author_name, read_time_label, credits_json, is_headline, status, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          id,
          category_id,
          cleanTitle,
          cleanSlug,
          String(excerpt).trim(),
          String(body).trim(),
          String(cover_image_url || '/assets/fashion-tren-remaja.jpg').trim(),
          String(author_name).trim(),
          String(read_time_label).trim(),
          JSON.stringify(credits_json || {}),
          is_headline ? 1 : 0,
          allowedStatus,
        ]
      );

      await writeAuditLog(pool, req.auth.userId, 'CREATE_ARTICLE', 'trx_articles', id, {
        slug: cleanSlug,
        status: allowedStatus,
      });

      res.status(201).json({ data: { id, slug: cleanSlug, title: cleanTitle, status: allowedStatus } });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'DUPLICATE_SLUG', message: 'Slug artikel sudah digunakan. Gunakan slug lain.' });
      }
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/articles/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        category_id,
        title,
        slug,
        excerpt,
        body,
        cover_image_url,
        author_name,
        read_time_label,
        credits_json,
        is_headline,
        status,
      } = req.body || {};

      const cleanTitle = String(title || '').trim();
      const cleanSlug = String(slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      if (!cleanTitle || !cleanSlug || !category_id) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Judul, slug, dan rubrik wajib diisi.' });
      }

      const allowedStatus = ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : 'PUBLISHED';
      const pool = getDbPool();

      if (is_headline) {
        await pool.query(`UPDATE trx_articles SET is_headline = 0 WHERE id <> ?`, [id]);
      }

      const [result] = await pool.query(
        `UPDATE trx_articles
         SET category_id = ?, title = ?, slug = ?, excerpt = ?, body = ?, cover_image_url = ?,
             author_name = ?, read_time_label = ?, credits_json = ?, is_headline = ?, status = ?
         WHERE id = ?`,
        [
          category_id,
          cleanTitle,
          cleanSlug,
          String(excerpt || '').trim(),
          String(body || '').trim(),
          String(cover_image_url || '/assets/fashion-tren-remaja.jpg').trim(),
          String(author_name || 'Redaksi MODEL').trim(),
          String(read_time_label || '4 mnt baca').trim(),
          JSON.stringify(credits_json || {}),
          is_headline ? 1 : 0,
          allowedStatus,
          id,
        ]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'ARTICLE_NOT_FOUND' });
      }

      await writeAuditLog(pool, req.auth.userId, 'UPDATE_ARTICLE', 'trx_articles', id, {
        slug: cleanSlug,
        status: allowedStatus,
      });

      res.json({ data: { id, slug: cleanSlug, status: allowedStatus } });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'DUPLICATE_SLUG', message: 'Slug artikel sudah dipakai artikel lain.' });
      }
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.delete(
  '/admin/articles/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { id } = req.params;
      const pool = getDbPool();
      const [result] = await pool.query(`DELETE FROM trx_articles WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'ARTICLE_NOT_FOUND' });
      }
      await writeAuditLog(pool, req.auth.userId, 'DELETE_ARTICLE', 'trx_articles', id);
      res.json({ status: 'DELETED', id });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

/* ================= 6. VOTING ORDERS & IMMUTABLE AUDIT LOGS (MYSQL) ================= */
router.get(
  '/admin/voting/orders',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`
        SELECT o.*, c.full_name AS contestant_name, c.category AS contestant_category
        FROM trx_vote_orders o
        LEFT JOIN mst_contestants c ON c.id = o.contestant_id
        ORDER BY o.created_at DESC
        LIMIT 100
      `);
      res.json({ data: rows });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.get(
  '/admin/audit-logs',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (req, res) => {
    try {
      const pool = getDbPool();
      const whereClause =
        req.auth.role === ROLES.EVENT_FINANCE ? `WHERE target_entity = 'trx_vote_orders'` : '';
      const [rows] = await pool.query(
        `SELECT * FROM log_audit_trails ${whereClause} ORDER BY created_at DESC LIMIT 100`
      );
      res.json({
        data: rows.map((r) => ({
          ...r,
          payload_json: parseJsonField(r.payload_json, null),
        })),
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

export default router;
