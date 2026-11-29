import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { getDbPool } from '../db/pool.js';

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

async function fetchPublicPages(pool) {
  const [pages] = await pool.query(
    `SELECT id, title, slug, seo_title, seo_description, is_homepage, status
     FROM mst_pages
     WHERE status = 'PUBLISHED'
     ORDER BY is_homepage DESC, title ASC`
  );
  const [sections] = await pool.query(
    `SELECT id, page_id, section_type, sort_order, is_visible, config_json
     FROM mst_page_sections
     WHERE is_visible = 1
     ORDER BY sort_order ASC`
  );
  const sectionsByPage = new Map();
  for (const s of sections) {
    const list = sectionsByPage.get(s.page_id) || [];
    list.push({
      ...s,
      is_visible: Boolean(s.is_visible),
      config_json: parseJsonField(s.config_json, {}),
    });
    sectionsByPage.set(s.page_id, list);
  }
  return pages.map((p) => ({
    ...p,
    is_homepage: Boolean(p.is_homepage),
    sections: sectionsByPage.get(p.id) || [],
  }));
}

/* ================= FULL PUBLIC BOOTSTRAP (100% MYSQL) ================= */
router.get('/public/bootstrap', async (_req, res) => {
  try {
    const pool = getDbPool();
    const [
      [settingsRows],
      [menuRows],
      pages,
      [coverRows],
      [categoryRows],
      [articleRows],
      [campaignRows],
      [contestantRows],
      [packageRows],
      [eventRows],
      [videoRows],
      [academyRows],
      [partnerRows],
    ] = await Promise.all([
      pool.query(`SELECT * FROM mst_site_settings WHERE id = 1 LIMIT 1`),
      pool.query(`SELECT * FROM mst_menus WHERE is_visible = 1 ORDER BY sort_order ASC`),
      fetchPublicPages(pool),
      pool.query(`SELECT * FROM mst_cover_issues WHERE status = 'PUBLISHED' ORDER BY sort_order ASC`),
      pool.query(`SELECT * FROM mst_categories ORDER BY sort_order ASC`),
      pool.query(`
        SELECT a.*, c.name AS category_name, c.slug AS category_slug
        FROM trx_articles a
        JOIN mst_categories c ON c.id = a.category_id
        WHERE a.status = 'PUBLISHED'
        ORDER BY a.is_headline DESC, a.published_at DESC
      `),
      pool.query(`SELECT * FROM mst_vote_campaigns WHERE status = 'OPEN' ORDER BY created_at DESC LIMIT 1`),
      pool.query(`SELECT * FROM mst_contestants WHERE is_active = 1 ORDER BY total_votes DESC, id ASC`),
      pool.query(`SELECT * FROM mst_vote_packages WHERE is_active = 1 ORDER BY sort_order ASC`),
      pool.query(`SELECT * FROM mst_events WHERE is_visible = 1 ORDER BY sort_order ASC`),
      pool.query(`SELECT * FROM mst_videos WHERE is_visible = 1 ORDER BY sort_order ASC`),
      pool.query(`SELECT * FROM mst_academy_classes WHERE is_visible = 1 ORDER BY sort_order ASC`),
      pool.query(`SELECT * FROM mst_partners WHERE is_active = 1`),
    ]);

    const rawSettings = settingsRows[0] || {};
    const siteSettings = {
      ...rawSettings,
      theme_tokens_json: parseJsonField(rawSettings.theme_tokens_json, {}),
      tickers_json: parseJsonField(rawSettings.tickers_json, []),
      redaksi_json: parseJsonField(rawSettings.redaksi_json, []),
      contact_json: parseJsonField(rawSettings.contact_json, {}),
      music_json: parseJsonField(rawSettings.music_json, {
        enabled: true,
        autoplay: true,
        audio_url: '/content/assets/lagu-itm-yapmi.mp3',
        title: 'Lagu Resmi ITM YAPMI',
        ring_label: 'MODEL · INDONESIA · YAPMI · ',
        volume: 0.45,
      }),
    };

    const menus = menuRows.map((m) => ({
      ...m,
      is_pinned: Boolean(m.is_pinned),
      is_visible: Boolean(m.is_visible),
    }));

    const covers = coverRows.map((c) => ({
      ...c,
      is_featured: Boolean(c.is_featured),
      is_hero_fan: Boolean(c.is_hero_fan),
    }));

    const articles = articleRows.map((a) => ({
      id: a.id,
      slug: a.slug,
      category: a.category_name,
      category_slug: a.category_slug,
      title: a.title,
      excerpt: a.excerpt,
      body: a.body,
      image: a.cover_image_url,
      author: a.author_name,
      readTime: a.read_time_label,
      credits: parseJsonField(a.credits_json, {}),
      is_headline: Boolean(a.is_headline),
      published_at: a.published_at,
      date: new Date(a.published_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    }));

    const campaign = campaignRows[0]
      ? {
          ...campaignRows[0],
          alumni_json: parseJsonField(campaignRows[0].alumni_json, []),
        }
      : null;

    const contestants = contestantRows.map((c) => ({
      ...c,
      photo: c.photo_url,
      age: c.age_label,
    }));

    const packages = packageRows.map((p) => ({
      id: p.id,
      qty: p.vote_qty,
      label: p.label,
      price: p.price_idr,
      badge: p.badge_text,
    }));

    const academyClasses = academyRows.map((ac) => ({
      ...ac,
      highlights: parseJsonField(ac.highlights_json, []),
    }));

    res.json({
      data: {
        siteSettings,
        menus,
        pages,
        covers,
        categories: categoryRows,
        articles,
        voting: {
          campaign,
          contestants,
          packages,
        },
        events: eventRows,
        videos: videoRows,
        academyClasses,
        partners: partnerRows,
      },
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

/* ================= INDIVIDUAL PUBLIC ENDPOINTS ================= */
router.get('/public/site-config', async (_req, res) => {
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
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

router.get('/public/navigation', async (_req, res) => {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query(`SELECT * FROM mst_menus WHERE is_visible = 1 ORDER BY sort_order ASC`);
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
});

router.get('/public/pages/:slug', async (req, res) => {
  try {
    const pool = getDbPool();
    const previewToken = req.query.preview_token ? String(req.query.preview_token) : null;
    let previewAllowedPageId = null;

    if (previewToken && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(previewToken, process.env.JWT_SECRET);
        if (decoded?.type === 'PAGE_PREVIEW' && decoded?.pageId) {
          previewAllowedPageId = decoded.pageId;
        }
      } catch {
        // invalid/expired preview token
      }
    }

    const [rows] = await pool.query(
      `SELECT id, title, slug, seo_title, seo_description, is_homepage, status
       FROM mst_pages
       WHERE slug = ?
       LIMIT 1`,
      [req.params.slug]
    );
    const page = rows[0];
    if (!page) return res.status(404).json({ error: 'PAGE_NOT_FOUND' });

    const isPreview = page.status !== 'PUBLISHED' && previewAllowedPageId === page.id;
    if (page.status !== 'PUBLISHED' && !isPreview) {
      return res.status(404).json({ error: 'PAGE_NOT_PUBLISHED' });
    }

    const [sections] = await pool.query(
      `SELECT id, page_id, section_type, sort_order, is_visible, config_json
       FROM mst_page_sections
       WHERE page_id = ? AND is_visible = 1
       ORDER BY sort_order ASC`,
      [page.id]
    );

    res.json({
      is_preview: isPreview,
      data: {
        ...page,
        is_homepage: Boolean(page.is_homepage),
        sections: sections.map((s) => ({
          ...s,
          is_visible: Boolean(s.is_visible),
          config_json: parseJsonField(s.config_json, {}),
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

router.get('/public/voting/leaderboard', async (_req, res) => {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query(
      `SELECT * FROM mst_contestants WHERE is_active = 1 ORDER BY total_votes DESC, id ASC`
    );
    res.json({
      data: rows.map((c) => ({ ...c, photo: c.photo_url, age: c.age_label })),
    });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

router.get('/public/articles/:slug', async (req, res) => {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query(
      `SELECT a.*, c.name AS category_name, c.slug AS category_slug
       FROM trx_articles a
       JOIN mst_categories c ON c.id = a.category_id
       WHERE a.slug = ? AND a.status = 'PUBLISHED'
       LIMIT 1`,
      [req.params.slug]
    );
    const a = rows[0];
    if (!a) return res.status(404).json({ error: 'ARTICLE_NOT_FOUND' });

    const [relRows] = await pool.query(
      `SELECT a.id, a.slug, a.title, a.excerpt, a.cover_image_url, a.read_time_label, a.published_at, c.name AS category_name
       FROM trx_articles a
       JOIN mst_categories c ON c.id = a.category_id
       WHERE a.status = 'PUBLISHED' AND a.id <> ?
       ORDER BY (a.category_id = ?) DESC, a.published_at DESC
       LIMIT 3`,
      [a.id, a.category_id]
    );

    const formatArticle = (row) => ({
      id: row.id,
      slug: row.slug,
      category: row.category_name,
      category_slug: row.category_slug,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      image: row.cover_image_url,
      author: row.author_name,
      readTime: row.read_time_label,
      credits: parseJsonField(row.credits_json, {}),
      published_at: row.published_at,
      date: new Date(row.published_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });

    res.json({
      data: {
        ...formatArticle(a),
        related: relRows.map(formatArticle),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

/* ================= ZERO-LOGIN PAID VOTING ORDER (MYSQL) ================= */
router.post('/public/voting/orders', async (req, res) => {
  try {
    const {
      contestant_id,
      voter_name,
      voter_whatsapp,
      voter_email = null,
      vote_qty = 1,
      payment_method = 'QRIS',
    } = req.body;

    if (!contestant_id || !String(voter_name || '').trim() || !String(voter_whatsapp || '').trim()) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Finalis, nama, dan WhatsApp wajib diisi.' });
    }

    const pool = getDbPool();
    const [cRows] = await pool.query(
      `SELECT c.*, camp.unit_price, camp.admin_fee_bps
       FROM mst_contestants c
       JOIN mst_vote_campaigns camp ON camp.id = c.campaign_id
       WHERE c.id = ? AND c.is_active = 1 AND camp.status = 'OPEN'
       LIMIT 1`,
      [contestant_id]
    );
    const contestant = cRows[0];
    if (!contestant) {
      return res.status(404).json({ error: 'CONTESTANT_OR_CAMPAIGN_NOT_FOUND' });
    }

    const qty = Math.max(1, Math.min(10000, Math.floor(Number(vote_qty))));
    const unitPrice = Number(contestant.unit_price || 5000);
    const subtotal = qty * unitPrice;
    const adminFee = Math.round((subtotal * Number(contestant.admin_fee_bps || 70)) / 10000);
    const totalAmount = subtotal + adminFee;
    const allowedMethod = ['QRIS', 'VIRTUAL_ACCOUNT', 'EWALLET'].includes(payment_method)
      ? payment_method
      : 'QRIS';

    const orderId = `ord_${crypto.randomBytes(8).toString('hex')}`;
    const orderCode = `VOTE-${new Date().toISOString().slice(0, 7).replace('-', '')}-${String(
      Math.floor(100000 + Math.random() * 899999)
    )}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      `INSERT INTO trx_vote_orders
        (id, order_code, campaign_id, contestant_id, voter_name, voter_whatsapp, voter_email, vote_qty, unit_price, admin_fee, total_amount, payment_method, status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT', ?)`,
      [
        orderId,
        orderCode,
        contestant.campaign_id,
        contestant.id,
        String(voter_name).trim(),
        String(voter_whatsapp).trim(),
        voter_email ? String(voter_email).trim() : null,
        qty,
        unitPrice,
        adminFee,
        totalAmount,
        allowedMethod,
        expiresAt,
      ]
    );

    res.status(201).json({
      data: {
        id: orderId,
        order_code: orderCode,
        contestant_id: contestant.id,
        contestant_name: contestant.full_name,
        vote_qty: qty,
        unit_price: unitPrice,
        admin_fee: adminFee,
        total_amount: totalAmount,
        payment_method: allowedMethod,
        status: 'PENDING_PAYMENT',
        expires_at: expiresAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

/* ================= IDEMPOTENT PAYMENT WEBHOOK (MYSQL FOR UPDATE) ================= */
router.post('/webhooks/payment', async (req, res) => {
  const { order_code, status = 'PAID', pg_provider = 'MIDTRANS', pg_reference = null } = req.body;
  if (!order_code) return res.status(400).json({ error: 'ORDER_CODE_REQUIRED' });

  const pool = getDbPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.query(
      `SELECT * FROM trx_vote_orders WHERE order_code = ? FOR UPDATE`,
      [order_code]
    );
    const order = orders[0];
    if (!order) {
      await conn.rollback();
      return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
    }

    if (order.status === 'PAID') {
      await conn.commit();
      return res.json({ status: 'ALREADY_PROCESSED', order_code });
    }

    if (status === 'PAID') {
      const paidAt = new Date();
      await conn.query(
        `UPDATE trx_vote_orders SET status = 'PAID', paid_at = ? WHERE id = ?`,
        [paidAt, order.id]
      );

      await conn.query(
        `INSERT IGNORE INTO trx_vote_payments (id, order_code, pg_provider, pg_reference, amount_paid, raw_payload_json, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          `pay_${crypto.randomBytes(8).toString('hex')}`,
          order.order_code,
          pg_provider,
          pg_reference || `PG-${Date.now()}`,
          order.total_amount,
          JSON.stringify(req.body),
          paidAt,
        ]
      );

      await conn.query(
        `UPDATE mst_contestants SET total_votes = total_votes + ? WHERE id = ?`,
        [order.vote_qty, order.contestant_id]
      );

      await conn.query(
        `INSERT INTO log_audit_trails (id, actor_user_id, action_name, target_entity, target_id, payload_json)
         VALUES (?, 'pg_webhook', 'VOTE_ORDER_PAID', 'trx_vote_orders', ?, ?)`,
        [
          `aud_${crypto.randomBytes(8).toString('hex')}`,
          order.order_code,
          JSON.stringify({ contestant_id: order.contestant_id, vote_qty: order.vote_qty, total_amount: order.total_amount }),
        ]
      );
    }

    await conn.commit();

    const [updatedContestant] = await pool.query(
      `SELECT id, full_name, total_votes FROM mst_contestants WHERE id = ?`,
      [order.contestant_id]
    );

    res.json({
      status: 'OK',
      data: {
        order_code: order.order_code,
        status: 'PAID',
        contestant: updatedContestant[0] || null,
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error('Webhook error:', err);
    res.status(500).json({ error: 'WEBHOOK_TX_FAILED', message: err.message });
  } finally {
    conn.release();
  }
});

/* ================= NEWSLETTER SUBSCRIPTION (MYSQL) ================= */
router.post('/public/newsletter', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const sourcePage = String(req.body?.source_page || 'home').slice(0, 80);
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Masukkan alamat email yang valid.' });
    }
    const pool = getDbPool();
    const [result] = await pool.query(
      `INSERT IGNORE INTO trx_newsletter_subscribers (id, email, source_page) VALUES (?, ?, ?)`,
      [`sub_${crypto.randomBytes(6).toString('hex')}`, email, sourcePage]
    );
    res.status(201).json({
      data: {
        email,
        already_subscribed: result.affectedRows === 0,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'DB_ERROR', message: err.message });
  }
});

export default router;
