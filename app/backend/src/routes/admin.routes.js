import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { getDbPool } from '../db/pool.js';
import { ROLES, requireAdminRoles, signAdminToken } from '../middleware/adminAuth.js';

const router = Router();
const RESERVED_SLUGS = ['admin', 'api', 'login', 'assets', 'berita'];
const ALLOWED_SECTION_TYPES = [
  'HERO_MAGAZINE', 'TICKER_STRIP', 'ABOUT_STATS', 'COVER_FEATURED', 'COVER_ARCHIVE',
  'NEWS_GRID', 'COVER_CONTEST_BAND', 'VOTE_PANEL', 'ITM_SHOWCASE', 'VIDEO_GALLERY',
  'EVENT_AGENDA', 'ACADEMY_CLASSES', 'PARTNER_PROMO', 'CONTACT_NEWSLETTER',
  'RICH_TEXT_EDITORIAL', 'PHOTO_GALLERY',
];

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
            audio_url: '/content/assets/lagu-itm-yapmi.mp3',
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

/* ================= 4B. MODULE 2: DYNAMIC MULTI-PAGE & SECTION BUILDER (MYSQL) ================= */
router.get(
  '/admin/pages',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [[pages], [sections]] = await Promise.all([
        pool.query(`SELECT * FROM mst_pages ORDER BY is_homepage DESC, updated_at DESC`),
        pool.query(`SELECT * FROM mst_page_sections ORDER BY sort_order ASC`),
      ]);
      const secMap = new Map();
      for (const s of sections) {
        const arr = secMap.get(s.page_id) || [];
        arr.push({
          ...s,
          is_visible: Boolean(s.is_visible),
          config_json: parseJsonField(s.config_json, {}),
        });
        secMap.set(s.page_id, arr);
      }
      res.json({
        data: pages.map((p) => ({
          ...p,
          is_homepage: Boolean(p.is_homepage),
          sections: secMap.get(p.id) || [],
        })),
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/pages',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    const {
      title,
      slug,
      seo_title = null,
      seo_description = null,
      status = 'DRAFT',
      sections = [],
    } = req.body || {};

    const cleanTitle = String(title || '').trim();
    const cleanSlug = String(slug || cleanTitle)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanTitle || !cleanSlug) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Judul dan slug halaman wajib diisi.' });
    }
    if (RESERVED_SLUGS.includes(cleanSlug)) {
      return res.status(400).json({
        error: 'RESERVED_SLUG',
        message: `Slug "${cleanSlug}" dicadangkan oleh sistem (dilarang: ${RESERVED_SLUGS.join(', ')}).`,
      });
    }

    const allowedStatus = ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : 'DRAFT';
    const pageId = `pg_${crypto.randomBytes(6).toString('hex')}`;
    const pool = getDbPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `INSERT INTO mst_pages (id, title, slug, seo_title, seo_description, is_homepage, status)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        [pageId, cleanTitle, cleanSlug, seo_title || `${cleanTitle} — Majalah MODEL Indonesia`, seo_description, allowedStatus]
      );

      for (let i = 0; i < sections.length; i++) {
        const s = sections[i];
        if (!ALLOWED_SECTION_TYPES.includes(s.section_type)) continue;
        await conn.query(
          `INSERT INTO mst_page_sections (id, page_id, section_type, sort_order, is_visible, config_json)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            `sec_${crypto.randomBytes(6).toString('hex')}`,
            pageId,
            s.section_type,
            i + 1,
            s.is_visible === false ? 0 : 1,
            JSON.stringify(s.config_json || {}),
          ]
        );
      }

      await writeAuditLog(conn, req.auth.userId, 'CREATE_PAGE', 'mst_pages', pageId, {
        slug: cleanSlug,
        status: allowedStatus,
        sections_count: sections.length,
      });
      await conn.commit();
      res.status(201).json({ data: { id: pageId, title: cleanTitle, slug: cleanSlug, status: allowedStatus } });
    } catch (err) {
      await conn.rollback();
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'DUPLICATE_SLUG', message: `Slug "/${cleanSlug}" sudah dipakai halaman lain.` });
      }
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    } finally {
      conn.release();
    }
  }
);

router.put(
  '/admin/pages/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    const { id } = req.params;
    const { title, slug, seo_title, seo_description, status, sections } = req.body || {};

    const cleanTitle = String(title || '').trim();
    const cleanSlug = String(slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanTitle || !cleanSlug) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Judul dan slug halaman wajib diisi.' });
    }

    const pool = getDbPool();
    const [existingRows] = await pool.query(`SELECT * FROM mst_pages WHERE id = ? LIMIT 1`, [id]);
    const existing = existingRows[0];
    if (!existing) return res.status(404).json({ error: 'PAGE_NOT_FOUND' });

    if (!existing.is_homepage && RESERVED_SLUGS.includes(cleanSlug)) {
      return res.status(400).json({
        error: 'RESERVED_SLUG',
        message: `Slug "${cleanSlug}" dicadangkan oleh sistem.`,
      });
    }

    const allowedStatus = ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : existing.status;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE mst_pages
         SET title = ?, slug = ?, seo_title = ?, seo_description = ?, status = ?
         WHERE id = ?`,
        [cleanTitle, existing.is_homepage ? existing.slug : cleanSlug, seo_title || null, seo_description || null, allowedStatus, id]
      );

      if (Array.isArray(sections)) {
        await conn.query(`DELETE FROM mst_page_sections WHERE page_id = ?`, [id]);
        for (let i = 0; i < sections.length; i++) {
          const s = sections[i];
          if (!ALLOWED_SECTION_TYPES.includes(s.section_type)) continue;
          const secId = s.id && String(s.id).startsWith('sec_') ? s.id : `sec_${crypto.randomBytes(6).toString('hex')}`;
          await conn.query(
            `INSERT INTO mst_page_sections (id, page_id, section_type, sort_order, is_visible, config_json)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [secId, id, s.section_type, i + 1, s.is_visible === false ? 0 : 1, JSON.stringify(s.config_json || {})]
          );
        }
      }

      await writeAuditLog(conn, req.auth.userId, allowedStatus === 'PUBLISHED' ? 'PUBLISH_PAGE' : 'UPDATE_PAGE', 'mst_pages', id, {
        slug: cleanSlug,
        status: allowedStatus,
        sections_count: Array.isArray(sections) ? sections.length : undefined,
      });
      await conn.commit();
      res.json({ data: { id, title: cleanTitle, slug: cleanSlug, status: allowedStatus } });
    } catch (err) {
      await conn.rollback();
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'DUPLICATE_SLUG', message: `Slug "/${cleanSlug}" sudah digunakan.` });
      }
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    } finally {
      conn.release();
    }
  }
);

router.delete(
  '/admin/pages/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { id } = req.params;
      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT id, slug, is_homepage FROM mst_pages WHERE id = ? LIMIT 1`, [id]);
      const page = rows[0];
      if (!page) return res.status(404).json({ error: 'PAGE_NOT_FOUND' });
      if (page.is_homepage) {
        return res.status(400).json({ error: 'CANNOT_DELETE_HOMEPAGE', message: 'Halaman Beranda utama (is_homepage) tidak dapat dihapus.' });
      }
      await pool.query(`DELETE FROM mst_pages WHERE id = ?`, [id]);
      await writeAuditLog(pool, req.auth.userId, 'DELETE_PAGE', 'mst_pages', id, { slug: page.slug });
      res.json({ status: 'DELETED', id });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/pages/:id/preview-token',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    const token = jwt.sign(
      { type: 'PAGE_PREVIEW', pageId: req.params.id, userId: req.auth.userId },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    res.json({ data: { preview_token: token } });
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
        cover_image_url = '/content/assets/fashion-tren-remaja.jpg',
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
          String(cover_image_url || '/content/assets/fashion-tren-remaja.jpg').trim(),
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
          String(cover_image_url || '/content/assets/fashion-tren-remaja.jpg').trim(),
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

/* ================= 6. MODULE 4: PAID VOTING CONSOLE, FINALISTS & CSV EXPORT ================= */
router.get(
  '/admin/voting/overview',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [[campaigns], [contestants], [packages], [orders], [[agg]]] = await Promise.all([
        pool.query(`SELECT * FROM mst_vote_campaigns ORDER BY created_at DESC LIMIT 1`),
        pool.query(`SELECT * FROM mst_contestants ORDER BY total_votes DESC, id ASC`),
        pool.query(`SELECT * FROM mst_vote_packages ORDER BY sort_order ASC`),
        pool.query(`
          SELECT o.*, c.full_name AS contestant_name, c.category AS contestant_category
          FROM trx_vote_orders o
          LEFT JOIN mst_contestants c ON c.id = o.contestant_id
          ORDER BY o.created_at DESC
          LIMIT 200
        `),
        pool.query(`
          SELECT
            COUNT(CASE WHEN status = 'PAID' THEN 1 END) AS paid_orders,
            COUNT(CASE WHEN status = 'PENDING_PAYMENT' THEN 1 END) AS pending_orders,
            COALESCE(SUM(CASE WHEN status = 'PAID' THEN total_amount ELSE 0 END), 0) AS gross_idr,
            COALESCE(SUM(CASE WHEN status = 'PAID' THEN admin_fee ELSE 0 END), 0) AS admin_fee_idr
          FROM trx_vote_orders
        `),
      ]);

      const totalVotes = contestants.reduce((sum, c) => sum + Number(c.total_votes || 0), 0);
      res.json({
        data: {
          campaign: campaigns[0] || null,
          contestants: contestants.map((c) => ({ ...c, is_active: Boolean(c.is_active) })),
          packages,
          orders,
          summary: {
            total_votes: totalVotes,
            paid_orders: Number(agg?.paid_orders || 0),
            pending_orders: Number(agg?.pending_orders || 0),
            gross_idr: Number(agg?.gross_idr || 0),
            admin_fee_idr: Number(agg?.admin_fee_idr || 0),
            net_idr: Number(agg?.gross_idr || 0) - Number(agg?.admin_fee_idr || 0),
          },
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/voting/campaign',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (req, res) => {
    try {
      const { id, title, subtitle, unit_price, ends_at, status } = req.body || {};
      if (!id || !String(title || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'ID dan judul kampanye wajib diisi.' });
      }
      const allowedStatus = ['DRAFT', 'OPEN', 'CLOSED'].includes(status) ? status : 'OPEN';
      const price = Math.max(1000, Math.floor(Number(unit_price || 5000)));
      const pool = getDbPool();
      await pool.query(
        `UPDATE mst_vote_campaigns
         SET title = ?, subtitle = ?, unit_price = ?, ends_at = ?, status = ?
         WHERE id = ?`,
        [String(title).trim(), String(subtitle || '').trim(), price, new Date(ends_at), allowedStatus, id]
      );
      await writeAuditLog(pool, req.auth.userId, 'UPDATE_VOTE_CAMPAIGN', 'mst_vote_campaigns', id, {
        unit_price: price,
        status: allowedStatus,
      });
      res.json({ status: 'OK', id });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/voting/contestants',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (req, res) => {
    try {
      const { id, campaign_id = 'camp_2027', category, full_name, city, age_label, photo_url } = req.body || {};
      const cleanId = String(id || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
      const cleanName = String(full_name || '').trim();
      const allowedCat = ['COVER_BOY', 'COVER_GIRL', 'COVER_KIDS'].includes(category) ? category : null;
      if (!cleanId || !cleanName || !allowedCat || !String(city || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Kode finalis, kategori, nama, dan kota wajib diisi.' });
      }

      const pool = getDbPool();
      await pool.query(
        `INSERT INTO mst_contestants (id, campaign_id, category, full_name, city, age_label, photo_url, total_votes, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1)`,
        [
          cleanId,
          campaign_id,
          allowedCat,
          cleanName,
          String(city).trim(),
          String(age_label || '').trim() || null,
          String(photo_url || '/content/assets/vote-girl-1.jpg').trim(),
        ]
      );
      await writeAuditLog(pool, req.auth.userId, 'CREATE_CONTESTANT', 'mst_contestants', cleanId, {
        category: allowedCat,
        full_name: cleanName,
      });
      res.status(201).json({ data: { id: cleanId, full_name: cleanName, category: allowedCat } });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'DUPLICATE_ID', message: 'Kode finalis sudah digunakan.' });
      }
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/voting/contestants/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { category, full_name, city, age_label, photo_url, is_active } = req.body || {};
      const cleanName = String(full_name || '').trim();
      const allowedCat = ['COVER_BOY', 'COVER_GIRL', 'COVER_KIDS'].includes(category) ? category : null;
      if (!cleanName || !allowedCat || !String(city || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Kategori, nama, dan kota wajib diisi.' });
      }
      // Anti-tampering: total_votes is strictly excluded from manual UPDATE
      const pool = getDbPool();
      const [result] = await pool.query(
        `UPDATE mst_contestants
         SET category = ?, full_name = ?, city = ?, age_label = ?, photo_url = ?, is_active = ?
         WHERE id = ?`,
        [
          allowedCat,
          cleanName,
          String(city).trim(),
          String(age_label || '').trim() || null,
          String(photo_url || '/content/assets/vote-girl-1.jpg').trim(),
          is_active === false ? 0 : 1,
          id,
        ]
      );
      if (result.affectedRows === 0) return res.status(404).json({ error: 'CONTESTANT_NOT_FOUND' });
      await writeAuditLog(pool, req.auth.userId, 'UPDATE_CONTESTANT', 'mst_contestants', id, {
        category: allowedCat,
        is_active: is_active !== false,
      });
      res.json({ status: 'OK', id });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.get(
  '/admin/voting/orders/export.csv',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EVENT_FINANCE),
  async (req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`
        SELECT o.order_code, o.created_at, o.paid_at, o.contestant_id, c.full_name AS contestant_name,
               c.category, o.voter_name, o.voter_whatsapp, o.vote_qty, o.unit_price, o.admin_fee,
               o.total_amount, o.payment_method, o.status
        FROM trx_vote_orders o
        LEFT JOIN mst_contestants c ON c.id = o.contestant_id
        ORDER BY o.created_at DESC
      `);

      const header = [
        'order_code', 'created_at', 'paid_at', 'contestant_id', 'contestant_name', 'category',
        'voter_name', 'voter_whatsapp', 'vote_qty', 'unit_price', 'admin_fee', 'total_amount',
        'payment_method', 'status',
      ];
      const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csvLines = [
        header.join(','),
        ...rows.map((r) => header.map((col) => escapeCsv(r[col])).join(',')),
      ];

      await writeAuditLog(pool, req.auth.userId, 'EXPORT_VOTE_CSV', 'trx_vote_orders', null, {
        rows: rows.length,
      });

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="rekonsiliasi-vote-yapmi.csv"');
      res.send(csvLines.join('\n'));
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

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

/* ================= 7. MODULE 3/5/6: COVERS, PROGRAMS (EVENT/VIDEO/ACADEMY) & SPONSORSHIP ================= */
router.get(
  '/admin/covers',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT * FROM mst_cover_issues ORDER BY sort_order ASC, created_at DESC`);
      res.json({
        data: rows.map((c) => ({
          ...c,
          is_featured: Boolean(c.is_featured),
          is_hero_fan: Boolean(c.is_hero_fan),
        })),
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/covers',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const {
        edition_code,
        month_label,
        title,
        subtitle = '',
        summary = '',
        cover_image_url = '/assets/cover-sep-2026.jpg',
        pages_count = 112,
        rubrik_count = 18,
        credits_text = 'Studio Editorial YAPMI',
        is_featured = false,
        status = 'PUBLISHED',
      } = req.body || {};

      if (!String(edition_code || '').trim() || !String(title || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Kode edisi dan judul sampul wajib diisi.' });
      }
      const pool = getDbPool();
      const id = `cov_${crypto.randomBytes(6).toString('hex')}`;
      if (is_featured) {
        await pool.query(`UPDATE mst_cover_issues SET is_featured = 0`);
      }
      await pool.query(
        `INSERT INTO mst_cover_issues
          (id, edition_code, month_label, title, subtitle, summary, cover_image_url, pages_count, rubrik_count, credits_text, is_featured, is_hero_fan, sort_order, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?)`,
        [
          id,
          String(edition_code).trim(),
          String(month_label || '').trim() || 'Baru',
          String(title).trim(),
          String(subtitle).trim(),
          String(summary).trim(),
          String(cover_image_url).trim(),
          Number(pages_count || 112),
          Number(rubrik_count || 18),
          String(credits_text).trim(),
          is_featured ? 1 : 0,
          ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : 'PUBLISHED',
        ]
      );
      await writeAuditLog(pool, req.auth.userId, 'CREATE_COVER', 'mst_cover_issues', id, { edition_code });
      res.status(201).json({ data: { id } });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/covers/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        edition_code,
        month_label,
        title,
        subtitle,
        summary,
        cover_image_url,
        pages_count,
        rubrik_count,
        credits_text,
        is_featured,
        status,
      } = req.body || {};

      const pool = getDbPool();
      if (is_featured) {
        await pool.query(`UPDATE mst_cover_issues SET is_featured = 0 WHERE id <> ?`, [id]);
      }
      await pool.query(
        `UPDATE mst_cover_issues
         SET edition_code = ?, month_label = ?, title = ?, subtitle = ?, summary = ?, cover_image_url = ?,
             pages_count = ?, rubrik_count = ?, credits_text = ?, is_featured = ?, status = ?
         WHERE id = ?`,
        [
          String(edition_code || '').trim(),
          String(month_label || '').trim(),
          String(title || '').trim(),
          String(subtitle || '').trim(),
          String(summary || '').trim(),
          String(cover_image_url || '/assets/cover-sep-2026.jpg').trim(),
          Number(pages_count || 112),
          Number(rubrik_count || 18),
          String(credits_text || '').trim(),
          is_featured ? 1 : 0,
          ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status) ? status : 'PUBLISHED',
          id,
        ]
      );
      await writeAuditLog(pool, req.auth.userId, 'UPDATE_COVER', 'mst_cover_issues', id);
      res.json({ status: 'OK', id });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.delete(
  '/admin/covers/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const pool = getDbPool();
      await pool.query(`DELETE FROM mst_cover_issues WHERE id = ?`, [req.params.id]);
      await writeAuditLog(pool, req.auth.userId, 'DELETE_COVER', 'mst_cover_issues', req.params.id);
      res.json({ status: 'DELETED' });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

/* --- Module 05: Programs (Events, Videos, Academy) --- */
router.get(
  '/admin/programs',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [[events], [videos], [academyClasses]] = await Promise.all([
        pool.query(`SELECT * FROM mst_events ORDER BY sort_order ASC`),
        pool.query(`SELECT * FROM mst_videos ORDER BY sort_order ASC`),
        pool.query(`SELECT * FROM mst_academy_classes ORDER BY sort_order ASC`),
      ]);
      res.json({
        data: {
          events: events.map((e) => ({ ...e, is_visible: Boolean(e.is_visible) })),
          videos: videos.map((v) => ({ ...v, is_visible: Boolean(v.is_visible) })),
          academyClasses: academyClasses.map((a) => ({
            ...a,
            is_visible: Boolean(a.is_visible),
            highlights: parseJsonField(a.highlights_json, []),
          })),
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/events',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { date_day, date_month_year, title, location, badge_label = 'AGENDA', cta_url = '/itm' } = req.body || {};
      if (!String(date_day || '').trim() || !String(title || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Tanggal dan judul agenda wajib diisi.' });
      }
      const pool = getDbPool();
      const id = `ev_${crypto.randomBytes(5).toString('hex')}`;
      await pool.query(
        `INSERT INTO mst_events (id, event_kind, date_day, date_month_year, title, location, badge_label, cta_url, sort_order, is_visible)
         VALUES (?, 'AGENDA', ?, ?, ?, ?, ?, ?, 10, 1)`,
        [id, String(date_day).trim(), String(date_month_year || '').trim(), String(title).trim(), String(location || '').trim(), String(badge_label).trim(), String(cta_url).trim()]
      );
      await writeAuditLog(pool, req.auth.userId, 'CREATE_EVENT', 'mst_events', id);
      res.status(201).json({ data: { id } });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.delete(
  '/admin/events/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const pool = getDbPool();
      await pool.query(`DELETE FROM mst_events WHERE id = ?`, [req.params.id]);
      await writeAuditLog(pool, req.auth.userId, 'DELETE_EVENT', 'mst_events', req.params.id);
      res.json({ status: 'DELETED' });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.post(
  '/admin/videos',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { category_tag = 'MSTYLE TV', tag_color = '#0B6FE0', title, subtitle = '', thumbnail_url = '/content/assets/grand-final-2026-panggung.jpg', video_url, duration_label = '03:00' } = req.body || {};
      if (!String(title || '').trim() || !String(video_url || '').trim()) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Judul dan URL video wajib diisi.' });
      }
      const pool = getDbPool();
      const id = `vid_${crypto.randomBytes(5).toString('hex')}`;
      await pool.query(
        `INSERT INTO mst_videos (id, category_tag, tag_color, title, subtitle, thumbnail_url, video_url, duration_label, sort_order, is_visible)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 10, 1)`,
        [id, String(category_tag).trim(), String(tag_color).trim(), String(title).trim(), String(subtitle).trim(), String(thumbnail_url).trim(), String(video_url).trim(), String(duration_label).trim()]
      );
      await writeAuditLog(pool, req.auth.userId, 'CREATE_VIDEO', 'mst_videos', id);
      res.status(201).json({ data: { id } });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.delete(
  '/admin/videos/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const pool = getDbPool();
      await pool.query(`DELETE FROM mst_videos WHERE id = ?`, [req.params.id]);
      await writeAuditLog(pool, req.auth.userId, 'DELETE_VIDEO', 'mst_videos', req.params.id);
      res.json({ status: 'DELETED' });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/academy/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { title, schedule_label, poster_url, highlights = [], cta_whatsapp } = req.body || {};
      const pool = getDbPool();
      await pool.query(
        `UPDATE mst_academy_classes
         SET title = ?, schedule_label = ?, poster_url = ?, highlights_json = ?, cta_whatsapp = ?
         WHERE id = ?`,
        [
          String(title || '').trim(),
          String(schedule_label || '').trim(),
          String(poster_url || '').trim(),
          JSON.stringify(Array.isArray(highlights) ? highlights : []),
          String(cta_whatsapp || '').trim(),
          req.params.id,
        ]
      );
      await writeAuditLog(pool, req.auth.userId, 'UPDATE_ACADEMY', 'mst_academy_classes', req.params.id);
      res.json({ status: 'OK' });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

/* --- Module 06: Sponsorship Partners & Newsletter Subscribers --- */
router.get(
  '/admin/sponsorship',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (_req, res) => {
    try {
      const pool = getDbPool();
      const [[partners], [subscribers]] = await Promise.all([
        pool.query(`SELECT * FROM mst_partners`),
        pool.query(`SELECT * FROM trx_newsletter_subscribers ORDER BY subscribed_at DESC LIMIT 200`),
      ]);
      res.json({
        data: {
          partners: partners.map((p) => ({ ...p, is_active: Boolean(p.is_active) })),
          subscribers,
        },
      });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.put(
  '/admin/partners/:id',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const { eyebrow, brand_name, headline, description, image_url, cta_label, cta_url, is_active } = req.body || {};
      const pool = getDbPool();
      await pool.query(
        `UPDATE mst_partners
         SET eyebrow = ?, brand_name = ?, headline = ?, description = ?, image_url = ?, cta_label = ?, cta_url = ?, is_active = ?
         WHERE id = ?`,
        [
          String(eyebrow || '').trim(),
          String(brand_name || '').trim(),
          String(headline || '').trim(),
          String(description || '').trim(),
          String(image_url || '').trim(),
          String(cta_label || '').trim(),
          String(cta_url || '').trim(),
          is_active === false ? 0 : 1,
          req.params.id,
        ]
      );
      await writeAuditLog(pool, req.auth.userId, 'UPDATE_PARTNER', 'mst_partners', req.params.id);
      res.json({ status: 'OK' });
    } catch (err) {
      res.status(500).json({ error: 'DB_ERROR', message: err.message });
    }
  }
);

router.get(
  '/admin/newsletter/export.csv',
  requireAdminRoles(ROLES.SUPER_ADMIN, ROLES.EDITOR_REDAKSI),
  async (req, res) => {
    try {
      const pool = getDbPool();
      const [rows] = await pool.query(`SELECT email, source_page, subscribed_at FROM trx_newsletter_subscribers ORDER BY subscribed_at DESC`);
      const lines = [
        'email,source_page,subscribed_at',
        ...rows.map((r) => `"${r.email}","${r.source_page}","${r.subscribed_at}"`),
      ];
      await writeAuditLog(pool, req.auth.userId, 'EXPORT_NEWSLETTER_CSV', 'trx_newsletter_subscribers', null, { rows: rows.length });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="newsletter-subscribers.csv"');
      res.send(lines.join('\n'));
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
