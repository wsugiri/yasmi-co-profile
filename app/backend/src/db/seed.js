import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { getDbPool, closeDbPool } from './pool.js';

export async function runSeed() {
  const pool = getDbPool();

  /* 1. Users */
  const defaultPassHash = await bcrypt.hash('AdminModel2026!', 10);
  const users = [
    ['usr_super', 'Pemimpin Redaksi YAPMI', 'superadmin@majalahmodel.id', defaultPassHash, 'SUPER_ADMIN'],
    ['usr_editor', 'Tim Redaksi Editorial', 'redaksi@majalahmodel.id', defaultPassHash, 'EDITOR_REDAKSI'],
    ['usr_finance', 'Koordinator Event & Finance', 'finance@majalahmodel.id', defaultPassHash, 'EVENT_FINANCE'],
  ];
  for (const u of users) {
    await pool.query(
      `INSERT IGNORE INTO mst_users (id, full_name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)`,
      u
    );
  }

  /* 2. Site Settings */
  await pool.query(
    `INSERT INTO mst_site_settings
      (id, site_name, tagline, theme_tokens_json, logo_url, footer_logo_url, stamp_label, header_cta_label, header_cta_url, tickers_json, redaksi_json, contact_json, music_json)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       music_json = COALESCE(music_json, VALUES(music_json)),
       updated_at = CURRENT_TIMESTAMP`,
    [
      'Majalah MODEL Indonesia',
      'Top & Keren · Est. 1986',
      JSON.stringify({
        sky0: '#0757C4',
        sky1: '#0B6FE0',
        sky2: '#2C8FF0',
        sky3: '#7CC0FF',
        lime: '#D8F75A',
        ink: '#0E0E10',
      }),
      '/assets/logo-model.png',
      '/assets/logo-model.png',
      'MAJALAH MODEL • TOP & KEREN • EST 1986 •',
      'Vote Sekarang',
      '/vote',
      JSON.stringify([
        { text: 'Ikutilah Pemilihan Indonesia Top Model Peragawan Peragawati dan Mom & Kids 2027', is_active: true },
        { text: 'Voting Pemilihan Cover Boy, Cover Girl & Cover Kids 2027 resmi dibuka via QRIS & Virtual Account', is_active: true },
        { text: 'YAPMI Academy Batch Baru Jakarta — Kelas Basic & Advance Modeling dibuka', is_active: true },
      ]),
      JSON.stringify([
        { role: 'Penerbit', members: 'Yayasan Pembina Model Indonesia (YAPMI) · PT Rumah Produksi Yapmi Film' },
        { role: 'Pemimpin Umum / Redaksi', members: 'Iwan Setiawan Masse · Dewan Pembina YAPMI' },
        { role: 'Redaktur Pelaksana & Mode', members: 'Tim Redaksi Majalah MODEL Indonesia' },
        { role: 'Fotografi, Desain & Digital', members: 'Studio Editorial YAPMI & MStyle TV' },
      ]),
      JSON.stringify({
        address: 'Jl. Pemuda Rawamangun, Jakarta Timur — Sekretariat Nasional YAPMI',
        whatsapp: '0812-8899-1986',
        email: 'redaksi@majalahmodel.id',
        bank: 'BNI KCU Pemuda Rawamangun · 5555.12345.7 a.n. YAPMI',
      }),
      JSON.stringify({
        enabled: true,
        autoplay: true,
        audio_url: '/content/assets/lagu-itm-yapmi.mp3',
        title: 'Lagu Resmi ITM YAPMI',
        ring_label: 'MODEL · INDONESIA · YAPMI · ',
        volume: 0.45,
      }),
    ]
  );

  /* 3. Dynamic Menus (2-Level Hierarchy: Berita ▾, Video, YAPMI ▾) */
  await pool.query(`DELETE FROM mst_menus WHERE location = 'HEADER'`);
  const menus = [
    ['m1', 'HEADER', null, 'Beranda', 'INTERNAL_PAGE', '/', 1, 1, 1],
    ['m2', 'HEADER', null, 'Cover', 'INTERNAL_PAGE', '/cover', 1, 2, 1],
    ['m3', 'HEADER', null, 'Vote Cover', 'INTERNAL_PAGE', '/vote', 1, 3, 1],
    ['m4', 'HEADER', null, 'Berita', 'INTERNAL_PAGE', '/berita', 0, 4, 1],
    ['m4_1', 'HEADER', 'm4', 'Semua Berita', 'INTERNAL_PAGE', '/berita', 0, 1, 1],
    ['m4_2', 'HEADER', 'm4', 'Fashion', 'INTERNAL_PAGE', '/berita?cat=Fashion', 0, 2, 1],
    ['m4_3', 'HEADER', 'm4', 'Event YAPMI', 'INTERNAL_PAGE', '/berita?cat=Event%20YAPMI', 0, 3, 1],
    ['m4_4', 'HEADER', 'm4', 'Artis & Aktor', 'INTERNAL_PAGE', '/berita?cat=Artis%20%26%20Aktor', 0, 4, 1],
    ['m4_5', 'HEADER', 'm4', 'Wisata & Gaya', 'INTERNAL_PAGE', '/berita?cat=Wisata%20%26%20Gaya', 0, 5, 1],
    ['m5', 'HEADER', null, 'Video', 'INTERNAL_PAGE', '/video', 0, 5, 1],
    ['m6', 'HEADER', null, 'YAPMI', 'INTERNAL_PAGE', '/itm', 0, 6, 1],
    ['m6_1', 'HEADER', 'm6', 'Indonesia Top Model 2027', 'INTERNAL_PAGE', '/itm', 0, 1, 1],
    ['m6_2', 'HEADER', 'm6', 'YAPMI Academy', 'INTERNAL_PAGE', '/academy', 0, 2, 1],
    ['m6_3', 'HEADER', 'm6', 'Tentang & Redaksi', 'INTERNAL_PAGE', '/tentang', 0, 3, 1],
  ];
  for (const m of menus) {
    await pool.query(
      `INSERT INTO mst_menus (id, location, parent_id, label, link_type, target_url, is_pinned, sort_order, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m
    );
  }

  /* 4. Pages & Structured Sections */
  const pages = [
    ['pg_home', 'Beranda', 'home', 'Majalah MODEL Indonesia — Top & Keren (YAPMI)', 'Portal resmi Majalah MODEL Indonesia, YAPMI, Indonesia Top Model 2027, dan Pemilihan Cover.', 1, 'PUBLISHED'],
    ['pg_cover', 'Arsip Cover', 'cover', 'Arsip Sampul Majalah MODEL Indonesia 2026–2027', 'Jelajahi sampul cetak resmi dan cover story Majalah MODEL Indonesia.', 0, 'PUBLISHED'],
    ['pg_berita', 'Portal Berita', 'berita', 'Portal Berita Mode, Artis & Event YAPMI', 'Liputan terkini dunia fashion, remaja, hiburan, dan event YAPMI.', 0, 'PUBLISHED'],
    ['pg_vote', 'Pemilihan Cover & Vote', 'vote', 'Paid Voting Cover Boy, Girl & Kids 2027', 'Dukung finalis favorit Anda secara sah melalui QRIS dan Virtual Account.', 0, 'PUBLISHED'],
    ['pg_video', 'Galeri Video & MStyle TV', 'video', 'MStyle TV & Galeri Video — Majalah MODEL Indonesia', 'Dokumentasi Grand Final, Golden Ticket ITM 2027, dan YAPMI Academy.', 0, 'PUBLISHED'],
    ['pg_itm', 'Indonesia Top Model 2027', 'itm', 'Indonesia Top Model 2027 & Golden Ticket', 'Pendaftaran, syarat, dan jadwal Indonesia Top Model 2027.', 0, 'PUBLISHED'],
    ['pg_academy', 'YAPMI Academy', 'academy', 'YAPMI Academy — Basic & Advance Class', 'Sekolah modeling resmi Yayasan Pembina Model Indonesia.', 0, 'PUBLISHED'],
    ['pg_tentang', 'Tentang & Redaksi', 'tentang', 'Tentang Majalah MODEL Indonesia & YAPMI', 'Profil Yayasan Pembina Model Indonesia sejak 1986.', 0, 'PUBLISHED'],
  ];
  for (const p of pages) {
    await pool.query(
      `INSERT IGNORE INTO mst_pages (id, title, slug, seo_title, seo_description, is_homepage, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      p
    );
  }

  const sections = [
    ['sec_h1', 'pg_home', 'HERO_MAGAZINE', 1, 1, JSON.stringify({ heading: 'Panggung Talenta & Mode', subtitle: 'Sejak 1986 Majalah MODEL Indonesia bersama YAPMI mengangkat generasi muda kreatif dari halaman majalah menuju panggung Nasional hingga Internasional.' })],
    ['sec_h2', 'pg_home', 'ABOUT_STATS', 2, 1, JSON.stringify({})],
    ['sec_h3', 'pg_home', 'COVER_FEATURED', 3, 1, JSON.stringify({ heading: 'Cover Story' })],
    ['sec_h4', 'pg_home', 'NEWS_GRID', 4, 1, JSON.stringify({ heading: 'Kabar Terkini' })],
    ['sec_h5', 'pg_home', 'VOTE_PANEL', 5, 1, JSON.stringify({})],
    ['sec_h6', 'pg_home', 'EVENT_AGENDA', 6, 1, JSON.stringify({ heading: 'Agenda Liputan & Audisi' })],
    ['sec_h7', 'pg_home', 'VIDEO_GALLERY', 7, 1, JSON.stringify({ heading: 'MStyle TV & Galeri Video' })],
    ['sec_h8', 'pg_home', 'PARTNER_PROMO', 8, 1, JSON.stringify({})],
    ['sec_c1', 'pg_cover', 'COVER_FEATURED', 1, 1, JSON.stringify({ heading: 'Arsip Sampul 2026–2027' })],
    ['sec_b1', 'pg_berita', 'NEWS_GRID', 1, 1, JSON.stringify({ heading: 'Portal Berita Multi-Rubrik' })],
    ['sec_v1', 'pg_vote', 'VOTE_PANEL', 1, 1, JSON.stringify({})],
    ['sec_vid1', 'pg_video', 'VIDEO_GALLERY', 1, 1, JSON.stringify({ heading: 'MStyle TV & Galeri Video' })],
    ['sec_vid2', 'pg_video', 'EVENT_AGENDA', 2, 1, JSON.stringify({ heading: 'Agenda Liputan Mendatang' })],
    ['sec_i1', 'pg_itm', 'ITM_SHOWCASE', 1, 1, JSON.stringify({ mode: 'ITM' })],
    ['sec_i2', 'pg_itm', 'EVENT_AGENDA', 2, 1, JSON.stringify({ heading: 'Jadwal Audisi & Grand Final' })],
    ['sec_a1', 'pg_academy', 'ACADEMY_CLASSES', 1, 1, JSON.stringify({})],
    ['sec_a2', 'pg_academy', 'VIDEO_GALLERY', 2, 1, JSON.stringify({ heading: 'Dokumentasi Kelas & Runway' })],
    ['sec_t1', 'pg_tentang', 'ABOUT_STATS', 1, 1, JSON.stringify({})],
    ['sec_t2', 'pg_tentang', 'RICH_TEXT_EDITORIAL', 2, 1, JSON.stringify({ heading: 'Tentang Majalah MODEL Indonesia & YAPMI (Est. 1986)', body: 'Yayasan Pembina Model Indonesia (YAPMI) bersama PT Rumah Produksi Yapmi Film menerbitkan Majalah MODEL Indonesia sejak 1986. Kami menghadirkan ruang ekspresi mode remaja, pendidikan karakter melalui YAPMI Academy, serta panggung kompetisi bergengsi Indonesia Top Model dan Pemilihan Cover Boy, Cover Girl & Cover Kids tingkat nasional.' })],
  ];
  for (const s of sections) {
    await pool.query(
      `INSERT IGNORE INTO mst_page_sections (id, page_id, section_type, sort_order, is_visible, config_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      s
    );
  }

  /* 5. Cover Issues */
  const covers = [
    ['cov_sep_2026', 'NO. 412 · SEP 2026', 'Sep 2026', 'Generasi Baru Panggung Mode: Dari Audisi Daerah ke Sampul Nasional', 'Grand Final Special', 'Edisi spesial ini mengulas perjalanan para pemenang Grand Final 2026, wawancara mendalam bersama perancang busana wastra modern, panduan persiapan Indonesia Top Model 2027, serta tips perawatan kulit remaja bersama mitra resmi edisi.', '/assets/cover-sep-2026.jpg', 112, 18, 'Fotografer: Studio Editorial YAPMI · Jakarta', 1, 1, 'center', 1],
    ['cov_agu_2026', 'NO. 411 · AGU 2026', 'Agu 2026', 'Pesona Wastra Nusantara', 'Edisi Kemerdekaan', 'Eksplorasi batik kontemporer dan tenun daerah oleh desainer muda Indonesia.', '/assets/cover-agu-2026.jpg', 108, 16, 'Studio YAPMI Jakarta', 0, 1, 'right', 2],
    ['cov_jul_2026', 'NO. 410 · JUL 2026', 'Jul 2026', 'Summer Runway & Talent', 'Mid-Year Spotlight', 'Sorotan gaya musim panas remaja dan profil finalis terbaik audisi provinsi.', '/assets/cover-jul-2026.jpg', 104, 16, 'Studio YAPMI Jakarta', 0, 1, 'left', 3],
    ['cov_jun_2026', 'NO. 409 · JUN 2026', 'Jun 2026', 'Young Talent Spotlight', 'Edisi Liburan', 'Kisah inspiratif pelajar berprestasi di dunia modeling dan seni peran.', '/assets/cover-jun-2026.jpg', 100, 15, 'Studio YAPMI Jakarta', 0, 0, null, 4],
    ['cov_mei_2026', 'NO. 408 · MEI 2026', 'Mei 2026', 'Modern Kebaya & Batik', 'Edisi Budaya', 'Padu padan kebaya modern untuk panggung formal dan pemotretan editorial.', '/assets/cover-mei-2026.jpg', 104, 16, 'Studio YAPMI Jakarta', 0, 0, null, 5],
    ['cov_apr_2026', 'NO. 407 · APR 2026', 'Apr 2026', 'Urban Youth Style', 'Street Editorial', 'Tren layering dan aksen warna cerah bagi generasi kreatif perkotaan.', '/assets/cover-apr-2026.jpg', 96, 14, 'Studio YAPMI Jakarta', 0, 0, null, 6],
  ];
  for (const c of covers) {
    await pool.query(
      `INSERT IGNORE INTO mst_cover_issues
        (id, edition_code, month_label, title, subtitle, summary, cover_image_url, pages_count, rubrik_count, credits_text, is_featured, is_hero_fan, fan_slot, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  /* 6. Categories & Articles */
  const categories = [
    ['cat_fashion', 'Fashion', 'fashion', 1],
    ['cat_event', 'Event YAPMI', 'event-yapmi', 2],
    ['cat_artis', 'Artis & Aktor', 'artis-aktor', 3],
    ['cat_wisata', 'Wisata & Gaya', 'wisata-gaya', 4],
  ];
  for (const cat of categories) {
    await pool.query(`INSERT IGNORE INTO mst_categories (id, name, slug, sort_order) VALUES (?, ?, ?, ?)`, cat);
  }

  const articles = [
    ['art_1', 'cat_fashion', 'Guratan Batu Bara Kalimantan Timur Menjelma Motif Batik Koleksi Ratie', 'koleksi-ratie-batu-bara', 'Desainer muda mengangkat tekstur mineral nusantara ke atas kain tenun dan sutra modern dalam peragaan panggung Jakarta.', 'Tekstur alami batu bara Kalimantan Timur diterjemahkan secara artistik menjadi garis geometris dan gradasi arang-emas pada koleksi terbaru Ratie. Melalui teknik batik tulis kontemporer, siluet tegas dipadukan dengan drape ringan yang ramah untuk generasi muda.\n\nKoleksi ini mendapat sambutan hangat dari para juri dan pengamat mode nasional saat tampil di panggung spesial Majalah MODEL Indonesia.', '/content/assets/fashion-ratie-batubara.jpg', 'Redaksi Mode MODEL', '4 mnt baca', JSON.stringify({ fotografer: 'Studio YAPMI', stylist: 'Nadia Larasati', lokasi: 'Jakarta Fashion Hall' }), 1, '2026-11-25 10:00:00'],
    ['art_2', 'cat_event', 'Kemeriahan Grand Final Pemilihan Cover Boy, Girl & Kids 2026 di Jakarta', 'grand-final-2026-panggung', 'Ratusan finalis dari 34 provinsi tampil memukau membawakan busana etnik modern di hadapan dewan juri nasional.', 'Malam puncak Grand Final 2026 menjadi bukti nyata regenerasi talenta modeling Indonesia. Setiap finalis dinilai bukan hanya dari catwalk dan fotogenik, melainkan juga public speaking, etika panggung, serta wawasan budaya nusantara.\n\nPara pemenang resmi akan menghiasi sampul Majalah MODEL Indonesia edisi mendatang sekaligus menjadi duta generasi muda kreatif.', '/content/assets/grand-final-2026-panggung.jpg', 'Tim Liputan YAPMI', '5 mnt baca', JSON.stringify({ fotografer: 'Tim Dokumentasi YAPMI', stylist: 'Dewan Juri Mode', lokasi: 'Ballroom Jakarta' }), 0, '2026-11-22 14:30:00'],
    ['art_3', 'cat_artis', 'Agnez Mo Cetak Sejarah di Madame Tussauds Hollywood, Alumni Inspiratif Generasi Muda', 'agnez-mo-madame-tussauds', 'Perjalanan konsistensi sejak usia belia hingga panggung internasional menjadi pelajaran berharga bagi talenta muda Indonesia.', 'Dedikasi tanpa henti membawa nama Indonesia berkibar di kancah hiburan dunia. Di Majalah MODEL Indonesia, kisah perjalanan para alumni panggung remaja terus menjadi pemantik semangat bagi peserta audisi baru setiap tahunnya.', '/content/assets/artis-agnez.jpg', 'Redaksi Hiburan', '3 mnt baca', JSON.stringify({ fotografer: 'Arsip Redaksi', stylist: 'Editorial Desk', lokasi: 'Los Angeles / Jakarta' }), 0, '2026-11-20 09:15:00'],
    ['art_4', 'cat_fashion', 'Tren Layering & Warna Acid Lime: Panduan Gaya Editorial Remaja 2027', 'tren-remaja-urban-2027', 'Perpaduan warna biru elektrik, netral monokrom, dan sentuhan lime menjadi signature baru street style kampus & pemotretan.', 'Musim baru menghadirkan pendekatan berani pada proporsi jaket ringan, celana tailored santai, serta aksen warna cerah yang langsung mencuri perhatian kamera. Kunci utamanya adalah kenyamanan bergerak dan kepercayaan diri.', '/content/assets/fashion-tren-remaja.jpg', 'Redaksi Mode MODEL', '4 mnt baca', JSON.stringify({ fotografer: 'YAPMI Studio', stylist: 'Raka & Tim', lokasi: 'Studio Rawamangun' }), 0, '2026-11-18 11:00:00'],
    ['art_5', 'cat_artis', 'Maudy Ayunda: Menyeimbangkan Dunia Seni, Literasi, dan Kepemimpinan Muda', 'maudy-ayunda-karya-pendidikan', 'Sosok multitalenta yang membuktikan bahwa kecerdasan intelektual dan ekspresi kreatif dapat berjalan beriringan.', 'Dalam wawancara eksklusif, pentingnya disiplin belajar dan manajemen waktu menjadi pesan utama bagi para finalis Cover Girl dan pelajar Indonesia yang ingin berkarier di industri kreatif.', '/content/assets/aktor-maudy.jpg', 'Redaksi Profil', '4 mnt baca', JSON.stringify({ fotografer: 'Arsip Editorial', stylist: 'Tim Profil', lokasi: 'Jakarta' }), 0, '2026-11-15 16:00:00'],
    ['art_6', 'cat_wisata', 'Eksotisme Istano Basa Pagaruyung sebagai Latar Pemotretan Editorial Wastra', 'wisata-istano-basa-pagaruyung', 'Arsitektur ikonik Minangkabau menghadirkan kontras magis untuk pemotretan busana tenun songket generasi baru.', 'Memadukan pariwisata budaya dengan editorial mode membuka ruang promosi baru bagi daerah. Motif ukiran kayu dan warna hangat Istano Basa memberi dimensi sinematik pada setiap frame.', '/content/assets/wisata-pagaruyung.jpg', 'Redaksi Travel & Budaya', '3 mnt baca', JSON.stringify({ fotografer: 'Kontributor Sumbar', stylist: 'Tim Wastra', lokasi: 'Tanah Datar, Sumatera Barat' }), 0, '2026-11-12 08:45:00'],
  ];
  for (const a of articles) {
    await pool.query(
      `INSERT IGNORE INTO trx_articles
        (id, category_id, title, slug, excerpt, body, cover_image_url, author_name, read_time_label, credits_json, is_headline, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a
    );
  }

  /* 7. Paid Voting Campaign, Contestants & Packages */
  await pool.query(
    `INSERT IGNORE INTO mst_vote_campaigns (id, title, subtitle, unit_price, admin_fee_bps, starts_at, ends_at, status, alumni_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?)`,
    [
      'camp_2027',
      'Pemilihan Cover Boy, Cover Girl & Cover Kids 2027',
      'Paid Voting Periode Grand Final 2027 Sedang Berlangsung',
      5000,
      70,
      '2026-11-01 00:00:00',
      '2027-01-31 23:59:59',
      JSON.stringify(['Agnez Mo', 'Nicholas Saputra', 'Maudy Ayunda', 'Vino G. Bastian', 'Prilly Latuconsina', 'Jefri Nichol', 'Ratie Batubara', 'Mahalini', 'Alumni Cover Boy 1986–2026', 'Alumni Indonesia Top Model']),
    ]
  );

  const contestants = [
    ['CB-01', 'camp_2027', 'COVER_BOY', 'Raka Pratama', 'DKI Jakarta', '18 Thn', '/content/assets/vote-boy-1.jpg', 1420],
    ['CB-02', 'camp_2027', 'COVER_BOY', 'Dimas Mahendra', 'Bandung, Jawa Barat', '19 Thn', '/content/assets/vote-boy-2.jpg', 1185],
    ['CG-01', 'camp_2027', 'COVER_GIRL', 'Aurelia Kinanti', 'Surabaya, Jawa Timur', '17 Thn', '/content/assets/vote-girl-1.jpg', 1510],
    ['CG-02', 'camp_2027', 'COVER_GIRL', 'Nadine Azzahra', 'Medan, Sumatera Utara', '18 Thn', '/content/assets/vote-girl-2.jpg', 1340],
    ['CK-01', 'camp_2027', 'COVER_KIDS', 'Andreena Mikhayla', 'Jakarta Selatan', '9 Thn', '/content/assets/vote-kids-1.jpg', 980],
    ['CK-02', 'camp_2027', 'COVER_KIDS', 'Keysha Almahira', 'Yogyakarta', '10 Thn', '/content/assets/sorotan-juara-cover-girl.jpg', 865],
  ];
  for (const ct of contestants) {
    await pool.query(
      `INSERT IGNORE INTO mst_contestants (id, campaign_id, category, full_name, city, age_label, photo_url, total_votes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ct
    );
  }

  const packages = [
    ['pkg_1', 'camp_2027', 1, '1 Vote', 5000, null, 1],
    ['pkg_5', 'camp_2027', 5, '5 Vote', 25000, null, 2],
    ['pkg_10', 'camp_2027', 10, '10 Vote', 50000, 'Populer', 3],
    ['pkg_25', 'camp_2027', 25, '25 Vote', 125000, null, 4],
    ['pkg_50', 'camp_2027', 50, '50 Vote', 250000, 'Favorit', 5],
    ['pkg_100', 'camp_2027', 100, '100 Vote', 500000, 'Super Fan', 6],
  ];
  for (const pk of packages) {
    await pool.query(
      `INSERT IGNORE INTO mst_vote_packages (id, campaign_id, vote_qty, label, price_idr, badge_text, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      pk
    );
  }

  /* 8. Events / Agenda, Videos, Academy & Partner */
  const events = [
    ['ev_1', 'AGENDA', '14', 'DES 2026', 'Audisi Regional DKI Jakarta & Jawa Barat — ITM 2027', 'Balai Sarbini & Studio YAPMI Rawamangun, Jakarta', 'GOLDEN TICKET', '/itm', null, 1],
    ['ev_2', 'AGENDA', '10', 'JAN 2027', 'Roadshow Audisi Cover Boy, Girl & Kids — Surabaya & Bali', 'Tunjungan Hall, Surabaya · Jawa Timur', 'AUDISI TERBUKA', '/vote', null, 2],
    ['ev_3', 'AGENDA', '24', 'JAN 2027', 'Karantina Nasional & Pemotretan Editorial Edisi Khusus', 'Hotel & Studio Nasional YAPMI, Jakarta', 'FINALIS NASIONAL', '/academy', null, 3],
    ['ev_4', 'AGENDA', '07', 'FEB 2027', 'Malam Puncak Grand Final Indonesia Top Model 2027', 'Grand Ballroom Jakarta · Live MStyle TV', 'GRAND FINAL', '/itm', null, 4],
  ];
  for (const ev of events) {
    await pool.query(
      `INSERT IGNORE INTO mst_events (id, event_kind, date_day, date_month_year, title, location, badge_label, cta_url, meta_json, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ev
    );
  }

  const videos = [
    ['vid_1', 'GRAND FINAL', '#0B6FE0', 'Highlight Malam Puncak Grand Final Cover & ITM 2026', 'Cuplikan panggung busana etnik modern dan penobatan juara nasional.', '/content/assets/grand-final-2026-panggung.jpg', 'https://www.youtube.com/@MStyleTV', '04:18', 1],
    ['vid_2', 'GOLDEN TICKET', '#B8901F', 'Momen Penyerahan Golden Ticket Indonesia Top Model 2027', 'Antusiasme peserta daerah meraih tiket langsung menuju Jakarta.', '/content/assets/poster-golden-ticket.jpg', 'https://www.youtube.com/@MStyleTV', '02:54', 2],
    ['vid_3', 'YAPMI ACADEMY', '#1FC99A', 'Behind The Scenes: Latihan Catwalk & Kamera YAPMI Academy', 'Suasana kelas Basic & Advance bersama mentor senior YAPMI.', '/content/assets/ytm-studio-biru.jpg', 'https://www.youtube.com/@MStyleTV', '03:32', 3],
  ];
  for (const v of videos) {
    await pool.query(
      `INSERT IGNORE INTO mst_videos (id, category_tag, tag_color, title, subtitle, thumbnail_url, video_url, duration_label, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      v
    );
  }

  const academyClasses = [
    [
      'ac_basic',
      'BASIC CLASS',
      '#1FC99A',
      'Fondasi Catwalk, Postur & Percaya Diri',
      'Sabtu & Minggu · 8 Pertemuan Intensif',
      '/content/assets/poster-academy-basic.jpg',
      JSON.stringify([
        'Teknik dasar berjalan di runway & koreografi pose',
        'Pembentukan postur tubuh, ekspresi wajah & fotogenik',
        'Etika panggung & public speaking pemula',
      ]),
      'https://wa.me/6281288991986?text=Halo%20YAPMI%20Academy,%20saya%20ingin%20daftar%20Basic%20Class',
      1,
    ],
    [
      'ac_advance',
      'ADVANCE CLASS',
      '#D90012',
      'Persiapan Profesional, Editorial & Kontes Nasional',
      'Akhir Pekan · 12 Pertemuan + Portfolio Shoot',
      '/content/assets/poster-academy-advance.jpg',
      JSON.stringify([
        'Runway tingkat lanjut, high-fashion editorial & kamera',
        'Simulasi penjurian Indonesia Top Model & Cover Contest',
        'Sesi pemotretan studio profesional Majalah MODEL',
      ]),
      'https://wa.me/6281288991986?text=Halo%20YAPMI%20Academy,%20saya%20ingin%20daftar%20Advance%20Class',
      2,
    ],
  ];
  for (const ac of academyClasses) {
    await pool.query(
      `INSERT IGNORE INTO mst_academy_classes (id, tier_tag, accent_color, title, schedule_label, poster_url, highlights_json, cta_whatsapp, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ac
    );
  }

  await pool.query(
    `INSERT IGNORE INTO mst_partners (id, eyebrow, brand_name, headline, description, image_url, cta_label, cta_url, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      'ptn_dr_suci',
      'MITRA RESMI EDISI NOVEMBER 2026',
      'dr. Suci Skin Care',
      'Kulit Cerah & Sehat Siap Tampil di Depan Kamera.',
      'Rangkaian perawatan kulit teruji klinis bersama dr. Suci Skin Care mendukung para finalis Cover Boy, Cover Girl, dan talenta muda tampil percaya diri sepanjang karantina dan pemotretan studio.',
      '/content/assets/skincare-dr-suci.jpg',
      'Pasang Iklan & Sponsorship',
      'https://wa.me/6281288991986?text=Halo%20Redaksi%20MODEL,%20saya%20tertarik%20Sponsorship%20%26%20Iklan',
    ]
  );

  /* Normalize existing non-logo/non-cover content URLs to /content/assets/ */
  await pool.query(`UPDATE trx_articles SET cover_image_url = REPLACE(cover_image_url, '/assets/', '/content/assets/') WHERE cover_image_url LIKE '/assets/%' AND cover_image_url NOT LIKE '/assets/cover-%'`);
  await pool.query(`UPDATE mst_contestants SET photo_url = REPLACE(photo_url, '/assets/', '/content/assets/') WHERE photo_url LIKE '/assets/%'`);
  await pool.query(`UPDATE mst_videos SET thumbnail_url = REPLACE(thumbnail_url, '/assets/', '/content/assets/') WHERE thumbnail_url LIKE '/assets/%'`);
  await pool.query(`UPDATE mst_academy_classes SET poster_url = REPLACE(poster_url, '/assets/', '/content/assets/') WHERE poster_url LIKE '/assets/%'`);
  await pool.query(`UPDATE mst_partners SET image_url = REPLACE(image_url, '/assets/', '/content/assets/') WHERE image_url LIKE '/assets/%'`);
  await pool.query(`UPDATE mst_site_settings SET music_json = JSON_SET(music_json, '$.audio_url', '/content/assets/lagu-itm-yapmi.mp3') WHERE id = 1 AND JSON_UNQUOTE(JSON_EXTRACT(music_json, '$.audio_url')) = '/assets/lagu-itm-yapmi.mp3'`);

  await pool.query(
    `INSERT IGNORE INTO log_audit_trails (id, actor_user_id, action_name, target_entity, target_id, payload_json)
     VALUES ('aud_seed_full', 'system', 'SEED_PUBLIC_FULL', 'mst_pages', 'pg_home', ?)`,
    [JSON.stringify({ note: 'Full public editorial dataset seeded' })]
  );

  console.log('✅ Full MySQL public editorial seed completed successfully.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed()
    .then(() => closeDbPool())
    .catch((err) => {
      console.error('❌ Seed failed:', err.message);
      process.exit(1);
    });
}
