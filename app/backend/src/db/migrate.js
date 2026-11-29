import 'dotenv/config';
import mysql from 'mysql2/promise';

async function ensureDatabaseExists(dbUrl) {
  const parsed = new URL(dbUrl);
  const dbName = parsed.pathname.replace(/^\//, '');
  const rootUrl = new URL(dbUrl);
  rootUrl.pathname = '/';
  const conn = await mysql.createConnection(rootUrl.toString());
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.end();
}

export async function runMigrations() {
  const dbUrl = process.env.DB_DATA;
  if (!dbUrl) throw new Error('DB_DATA environment variable is required.');
  await ensureDatabaseExists(dbUrl);

  const conn = await mysql.createConnection(dbUrl);
  try {
    /* 1. Core Auth, Settings, Menus, Media, Audit */
    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_users (
        id VARCHAR(64) PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('SUPER_ADMIN', 'EDITOR_REDAKSI', 'EVENT_FINANCE') NOT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_login_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_site_settings (
        id INT PRIMARY KEY DEFAULT 1,
        site_name VARCHAR(120) NOT NULL,
        tagline VARCHAR(180) NULL,
        theme_tokens_json JSON NOT NULL,
        logo_url VARCHAR(255) NULL,
        footer_logo_url VARCHAR(255) NULL,
        stamp_label VARCHAR(120) NULL,
        header_cta_label VARCHAR(40) NOT NULL DEFAULT 'Vote Sekarang',
        header_cta_url VARCHAR(255) NOT NULL DEFAULT '/vote',
        tickers_json JSON NOT NULL,
        redaksi_json JSON NOT NULL,
        contact_json JSON NOT NULL,
        music_json JSON NULL,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [musicCol] = await conn.query(`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mst_site_settings' AND COLUMN_NAME = 'music_json'
    `);
    if (musicCol.length === 0) {
      await conn.query(`ALTER TABLE mst_site_settings ADD COLUMN music_json JSON NULL AFTER contact_json`);
    }

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_menus (
        id VARCHAR(64) PRIMARY KEY,
        location ENUM('HEADER', 'FOOTER_COL_1', 'FOOTER_COL_2', 'FOOTER_COL_3') NOT NULL,
        parent_id VARCHAR(64) NULL,
        label VARCHAR(80) NOT NULL,
        link_type ENUM('INTERNAL_PAGE', 'CUSTOM_URL', 'ANCHOR') NOT NULL DEFAULT 'INTERNAL_PAGE',
        target_url VARCHAR(255) NOT NULL,
        is_pinned TINYINT(1) NOT NULL DEFAULT 0,
        sort_order INT NOT NULL DEFAULT 0,
        is_visible TINYINT(1) NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_menus_location_sort (location, sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_media_assets (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(160) NOT NULL,
        file_url VARCHAR(255) NOT NULL,
        mime_type VARCHAR(80) NOT NULL,
        folder VARCHAR(64) NOT NULL DEFAULT 'general',
        focal_x DECIMAL(5,2) NOT NULL DEFAULT 50.00,
        focal_y DECIMAL(5,2) NOT NULL DEFAULT 25.00,
        uploaded_by VARCHAR(64) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    /* 2. Dynamic Pages & Structured Section Blocks */
    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_pages (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(160) NOT NULL,
        slug VARCHAR(120) NOT NULL UNIQUE,
        seo_title VARCHAR(180) NULL,
        seo_description TEXT NULL,
        is_homepage TINYINT(1) NOT NULL DEFAULT 0,
        status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_page_sections (
        id VARCHAR(64) PRIMARY KEY,
        page_id VARCHAR(64) NOT NULL,
        section_type ENUM(
          'HERO_MAGAZINE', 'TICKER_STRIP', 'ABOUT_STATS', 'COVER_FEATURED', 'COVER_ARCHIVE',
          'NEWS_GRID', 'COVER_CONTEST_BAND', 'VOTE_PANEL', 'ITM_SHOWCASE', 'VIDEO_GALLERY',
          'EVENT_AGENDA', 'ACADEMY_CLASSES', 'PARTNER_PROMO', 'CONTACT_NEWSLETTER',
          'RICH_TEXT_EDITORIAL', 'PHOTO_GALLERY'
        ) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_visible TINYINT(1) NOT NULL DEFAULT 1,
        config_json JSON NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_sections_page_sort (page_id, sort_order),
        CONSTRAINT fk_sections_page FOREIGN KEY (page_id) REFERENCES mst_pages(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    /* 3. Editorial Covers, Categories & Articles */
    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_cover_issues (
        id VARCHAR(64) PRIMARY KEY,
        edition_code VARCHAR(40) NOT NULL,
        month_label VARCHAR(40) NOT NULL,
        title VARCHAR(180) NOT NULL,
        subtitle VARCHAR(255) NULL,
        summary TEXT NULL,
        cover_image_url VARCHAR(255) NOT NULL,
        pages_count INT NOT NULL DEFAULT 112,
        rubrik_count INT NOT NULL DEFAULT 18,
        credits_text VARCHAR(255) NULL,
        is_featured TINYINT(1) NOT NULL DEFAULT 0,
        is_hero_fan TINYINT(1) NOT NULL DEFAULT 0,
        fan_slot ENUM('left', 'center', 'right') NULL,
        sort_order INT NOT NULL DEFAULT 0,
        status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_categories (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        slug VARCHAR(80) NOT NULL UNIQUE,
        sort_order INT NOT NULL DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS trx_articles (
        id VARCHAR(64) PRIMARY KEY,
        category_id VARCHAR(64) NOT NULL,
        title VARCHAR(220) NOT NULL,
        slug VARCHAR(180) NOT NULL UNIQUE,
        excerpt TEXT NOT NULL,
        body LONGTEXT NOT NULL,
        cover_image_url VARCHAR(255) NOT NULL,
        author_name VARCHAR(120) NOT NULL,
        read_time_label VARCHAR(40) NOT NULL DEFAULT '4 mnt baca',
        credits_json JSON NULL,
        is_headline TINYINT(1) NOT NULL DEFAULT 0,
        status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'PUBLISHED',
        published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_articles_status_pub (status, published_at),
        CONSTRAINT fk_articles_cat FOREIGN KEY (category_id) REFERENCES mst_categories(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    /* 4. Paid Voting Engine */
    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_vote_campaigns (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(180) NOT NULL,
        subtitle VARCHAR(255) NULL,
        unit_price INT NOT NULL DEFAULT 5000,
        admin_fee_bps INT NOT NULL DEFAULT 70,
        starts_at DATETIME NOT NULL,
        ends_at DATETIME NOT NULL,
        status ENUM('DRAFT', 'OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
        alumni_json JSON NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_contestants (
        id VARCHAR(32) PRIMARY KEY,
        campaign_id VARCHAR(64) NOT NULL,
        category ENUM('COVER_BOY', 'COVER_GIRL', 'COVER_KIDS') NOT NULL,
        full_name VARCHAR(140) NOT NULL,
        city VARCHAR(120) NOT NULL,
        age_label VARCHAR(40) NULL,
        photo_url VARCHAR(255) NOT NULL,
        total_votes INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_contestants_cat_votes (category, total_votes DESC),
        CONSTRAINT fk_contestants_campaign FOREIGN KEY (campaign_id) REFERENCES mst_vote_campaigns(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_vote_packages (
        id VARCHAR(64) PRIMARY KEY,
        campaign_id VARCHAR(64) NOT NULL,
        vote_qty INT NOT NULL,
        label VARCHAR(60) NOT NULL,
        price_idr INT NOT NULL,
        badge_text VARCHAR(40) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        CONSTRAINT fk_packages_campaign FOREIGN KEY (campaign_id) REFERENCES mst_vote_campaigns(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS trx_vote_orders (
        id VARCHAR(64) PRIMARY KEY,
        order_code VARCHAR(64) NOT NULL UNIQUE,
        campaign_id VARCHAR(64) NOT NULL,
        contestant_id VARCHAR(32) NOT NULL,
        voter_name VARCHAR(120) NOT NULL,
        voter_whatsapp VARCHAR(40) NOT NULL,
        voter_email VARCHAR(160) NULL,
        vote_qty INT NOT NULL,
        unit_price INT NOT NULL,
        admin_fee INT NOT NULL,
        total_amount INT NOT NULL,
        payment_method ENUM('QRIS', 'VIRTUAL_ACCOUNT', 'EWALLET') NOT NULL DEFAULT 'QRIS',
        status ENUM('PENDING_PAYMENT', 'PAID', 'EXPIRED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING_PAYMENT',
        expires_at DATETIME NOT NULL,
        paid_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_orders_status (status, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS trx_vote_payments (
        id VARCHAR(64) PRIMARY KEY,
        order_code VARCHAR(64) NOT NULL UNIQUE,
        pg_provider VARCHAR(40) NOT NULL DEFAULT 'MIDTRANS',
        pg_reference VARCHAR(120) NULL,
        amount_paid INT NOT NULL,
        raw_payload_json JSON NULL,
        verified_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    /* 5. Events (ITM & Agenda), Videos, Academy, Partners, Newsletter & Audit */
    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_events (
        id VARCHAR(64) PRIMARY KEY,
        event_kind ENUM('FLAGSHIP_ITM', 'AGENDA') NOT NULL DEFAULT 'AGENDA',
        date_day VARCHAR(20) NOT NULL,
        date_month_year VARCHAR(40) NOT NULL,
        title VARCHAR(180) NOT NULL,
        location VARCHAR(180) NOT NULL,
        badge_label VARCHAR(60) NULL,
        cta_url VARCHAR(255) NULL,
        meta_json JSON NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_visible TINYINT(1) NOT NULL DEFAULT 1
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_videos (
        id VARCHAR(64) PRIMARY KEY,
        category_tag VARCHAR(60) NOT NULL,
        tag_color VARCHAR(32) NOT NULL DEFAULT '#0B6FE0',
        title VARCHAR(180) NOT NULL,
        subtitle VARCHAR(220) NULL,
        thumbnail_url VARCHAR(255) NOT NULL,
        video_url VARCHAR(255) NOT NULL,
        duration_label VARCHAR(20) NOT NULL DEFAULT '02:45',
        sort_order INT NOT NULL DEFAULT 0,
        is_visible TINYINT(1) NOT NULL DEFAULT 1
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_academy_classes (
        id VARCHAR(64) PRIMARY KEY,
        tier_tag VARCHAR(40) NOT NULL,
        accent_color VARCHAR(32) NOT NULL,
        title VARCHAR(180) NOT NULL,
        schedule_label VARCHAR(160) NOT NULL,
        poster_url VARCHAR(255) NOT NULL,
        highlights_json JSON NOT NULL,
        cta_whatsapp VARCHAR(160) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_visible TINYINT(1) NOT NULL DEFAULT 1
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS mst_partners (
        id VARCHAR(64) PRIMARY KEY,
        eyebrow VARCHAR(120) NOT NULL,
        brand_name VARCHAR(120) NOT NULL,
        headline VARCHAR(220) NOT NULL,
        description TEXT NOT NULL,
        image_url VARCHAR(255) NOT NULL,
        cta_label VARCHAR(80) NOT NULL,
        cta_url VARCHAR(255) NOT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS trx_newsletter_subscribers (
        id VARCHAR(64) PRIMARY KEY,
        email VARCHAR(160) NOT NULL UNIQUE,
        source_page VARCHAR(80) NOT NULL DEFAULT 'home',
        subscribed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS log_audit_trails (
        id VARCHAR(64) PRIMARY KEY,
        actor_user_id VARCHAR(64) NOT NULL,
        action_name VARCHAR(80) NOT NULL,
        target_entity VARCHAR(80) NOT NULL,
        target_id VARCHAR(64) NULL,
        payload_json JSON NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_audit_entity_time (target_entity, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('✅ Full MySQL migrations (all public + CMS tables) completed successfully.');
  } finally {
    await conn.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations().catch((err) => {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  });
}
