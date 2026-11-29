# 🗄️ 00 - Kamus Data Terpusat & State Machine (Data Dictionary)

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](index.md)**  
> 🏷️ Lingkup Sistem: Single Source of Truth untuk seluruh Entitas CMS, Dynamic Multi-Page & Structured Blocks, Editorial, Paid Voting, Event/Academy, dan Audit Log  
> 📌 Konvensi Prefix Tabel:
> - `mst_` : Master Data (Konfigurasi situs, user admin, menu, halaman, blok, edisi cover, kategori, finalis, event, kelas academy, media)
> - `trx_` : Data Transaksional (Artikel berita, order voting berbayar, transaksi payment gateway, subscriber newsletter)
> - `log_` : Data Audit & Analitik (Rekam jejak `/admin`, log webhook payment gateway, statistik kunjungan halaman)

---

## 🏛️ 1. Entitas & Relasi Data (Entity-Relationship Overview)

```mermaid
erDiagram
    mst_users ||--o{ trx_articles : authors
    mst_users ||--o{ log_audit_trails : performs
    mst_pages ||--o{ mst_page_sections : contains
    mst_menus ||--o{ mst_menus : parent_of
    mst_pages ||--o{ mst_menus : linked_by
    mst_categories ||--o{ trx_articles : categorizes
    mst_vote_campaigns ||--o{ mst_contestants : includes
    mst_vote_campaigns ||--o{ mst_vote_packages : defines
    mst_contestants ||--o{ trx_vote_orders : receives
    trx_vote_orders ||--o{ trx_vote_payments : settled_by
    mst_media_assets ||--o{ mst_cover_issues : cover_image
    mst_media_assets ||--o{ trx_articles : featured_image
```

---

## 📋 2. Definisi Entitas & Skema Tabel

### A. Core CMS, Appearance, Menu & Page Builder (`mst_*`)

#### `mst_users` (Akun Admin Backoffice `/admin`)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key user admin. |
| `full_name` | `VARCHAR(120)` | No | - | Nama lengkap staf/pengurus redaksi. |
| `email` | `VARCHAR(120)` | No | - | Email login unik (`/admin/login`). |
| `password_hash` | `VARCHAR(255)` | No | - | Hash bcrypt/argon2 password. |
| `role` | `ENUM` | No | `'EDITOR_REDAKSI'` | Enum: `'SUPER_ADMIN'`, `'EDITOR_REDAKSI'`, `'EVENT_FINANCE'`. |
| `is_active` | `BOOLEAN` | No | `TRUE` | Menonaktifkan akun tanpa menghapus riwayat audit. |
| `last_login_at` | `TIMESTAMP` | Yes | `NULL` | Waktu login terakhir ke `/admin`. |

#### `mst_site_settings` (Konfigurasi Global Brand, Tema, Redaksi & Kontak — Singleton)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key (1 baris aktif per instalasi). |
| `site_name` | `VARCHAR(120)` | No | `'Majalah MODEL Indonesia'` | Nama situs/majalah. |
| `tagline` | `VARCHAR(120)` | No | `'Top & Keren'` | Tagline utama brand. |
| `logo_asset_id` | `UUID` | Yes | `NULL` | FK ke `mst_media_assets.id` (Logo header & footer). |
| `stamp_asset_id` | `UUID` | Yes | `NULL` | FK ke `mst_media_assets.id` (Stempel redaksi). |
| `theme_tokens_json` | `JSONB` | No | `'{}'` | Warna tema: `sky1` (`#0b6fe0`), `sky2`, `sky3`, `lime` (`#d8f75a`), `ink` (`#0e0e10`). |
| `header_cta_label` | `VARCHAR(40)` | No | `'Vote Sekarang'` | Label tombol CTA kanan atas di navbar. |
| `header_cta_url` | `VARCHAR(255)` | No | `'/vote'` | URL tujuan tombol CTA navbar. |
| `ads_banner_json` | `JSONB` | No | `'{}'` | Konfigurasi strip pasang iklan WA (`is_active`, `text`, `wa_number`, `wa_template`). |
| `tickers_json` | `JSONB` | No | `'[]'` | Array baris *running text* (teks, warna strip, `is_active`, urutan). |
| `editorial_board_json` | `JSONB` | No | `'[]'` | Susunan Redaksi di footer (`role_title`, `members[]`, `sort_order`). |
| `contact_info_json` | `JSONB` | No | `'{}'` | Alamat redaksi, daftar WA, email, rekening bank resmi, dan tautan sosial media. |
| `updated_at` | `TIMESTAMP` | No | `NOW()` | Waktu perubahan terakhir. |

#### `mst_menus` (Menu Navigasi Dinamis Header, Dropdown & Footer)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key item menu. |
| `location` | `ENUM` | No | `'HEADER'` | Enum: `'HEADER'`, `'FOOTER_COL_1'`, `'FOOTER_COL_2'`, `'FOOTER_COL_3'`. |
| `parent_id` | `UUID` | Yes | `NULL` | Self-FK ke `mst_menus.id` untuk membuat menu dropdown (maksimal 2 level). |
| `label` | `VARCHAR(40)` | No | - | Teks menu yang tampil (validasi CMS: maks. 24 karakter untuk `HEADER` agar anti-wrap). |
| `link_type` | `ENUM` | No | `'INTERNAL_PAGE'` | Enum: `'INTERNAL_PAGE'`, `'CATEGORY_FILTER'`, `'EXTERNAL_URL'`, `'ANCHOR'`. |
| `page_id` | `UUID` | Yes | `NULL` | FK ke `mst_pages.id` jika `link_type = 'INTERNAL_PAGE'`. |
| `target_url` | `VARCHAR(255)` | Yes | `NULL` | URL manual jika `EXTERNAL_URL` / `ANCHOR` / query filter. |
| `open_in_new_tab` | `BOOLEAN` | No | `FALSE` | Membuka tautan di tab baru. |
| `is_pinned` | `BOOLEAN` | No | `FALSE` | Jika `TRUE`, item `HEADER` diprioritaskan tetap tampil di baris utama sebelum masuk ke dropdown overflow `Lainnya ▾`. |
| `sort_order` | `INTEGER` | No | `0` | Urutan tampil menu (*drag-and-drop*). |
| `is_visible` | `BOOLEAN` | No | `TRUE` | Toggle tampil/sembunyi tanpa menghapus menu. |

#### `mst_pages` (Halaman Dinamis Multi-Page `/:slug`)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key halaman. |
| `title` | `VARCHAR(140)` | No | - | Judul halaman (contoh: *Beranda*, *Arsip Cover*, *ITM 2027*, *Media Kit*). |
| `slug` | `VARCHAR(100)` | No | - | URL slug unik (`'home'` untuk `/`, `'cover'`, `'berita'`, `'vote'`, `'itm'`, `'academy'`, `'tentang'`, dst.). |
| `is_homepage` | `BOOLEAN` | No | `FALSE` | Menandai halaman yang dirender pada root `/`. |
| `seo_title` | `VARCHAR(160)` | Yes | `NULL` | Meta `<title>` untuk SEO & OpenGraph. |
| `seo_description` | `VARCHAR(300)` | Yes | `NULL` | Meta description halaman. |
| `og_image_asset_id` | `UUID` | Yes | `NULL` | FK ke `mst_media_assets.id` untuk preview share media sosial. |
| `status` | `ENUM` | No | `'DRAFT'` | Enum: `'DRAFT'`, `'PUBLISHED'`, `'ARCHIVED'`. |
| `published_at` | `TIMESTAMP` | Yes | `NULL` | Waktu terakhir dipublikasikan. |

#### `mst_page_sections` (Blok Komponen Terstruktur di Dalam Halaman)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key blok/section. |
| `page_id` | `UUID` | No | - | FK ke `mst_pages.id`. |
| `section_type` | `ENUM` | No | - | Enum katalog blok: `'HERO_MAGAZINE'`, `'TICKER_STRIP'`, `'ABOUT_STATS'`, `'COVER_FEATURED'`, `'COVER_ARCHIVE'`, `'NEWS_GRID'`, `'COVER_CONTEST_BAND'`, `'VOTE_PANEL'`, `'ITM_SHOWCASE'`, `'VIDEO_GALLERY'`, `'EVENT_AGENDA'`, `'ACADEMY_CLASSES'`, `'PARTNER_PROMO'`, `'CONTACT_NEWSLETTER'`, `'RICH_TEXT_EDITORIAL'`, `'PHOTO_GALLERY'`. |
| `anchor_id` | `VARCHAR(50)` | Yes | `NULL` | ID anchor opsional (mis. `vote`, `itm-daftar`) untuk deep-link. |
| `config_json` | `JSONB` | No | `'{}'` | Payload terstruktur sesuai skema tiap `section_type` (judul, subjudul, jumlah item, filter kategori, CTA, warna latar). |
| `sort_order` | `INTEGER` | No | `0` | Urutan vertikal blok di dalam halaman. |
| `is_visible` | `BOOLEAN` | No | `TRUE` | Toggle tampil/sembunyi blok tanpa menghapus konfigurasinya. |

#### `mst_media_assets` (Media Library Terpusat)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key aset media. |
| `file_name` | `VARCHAR(180)` | No | - | Nama file asli. |
| `file_url` | `TEXT` | No | - | URL publik CDN / Object Storage. |
| `mime_type` | `VARCHAR(60)` | No | - | Contoh: `image/jpeg`, `image/webp`, `video/mp4`. |
| `file_size_bytes` | `INTEGER` | No | `0` | Ukuran file. |
| `alt_text` | `VARCHAR(200)` | Yes | `NULL` | Teks alternatif untuk SEO & aksesibilitas. |
| `focal_point` | `VARCHAR(30)` | No | `'center center'` | Posisi crop CSS (`object-position`, mis. `center 22%`). |
| `folder_tag` | `VARCHAR(40)` | No | `'GENERAL'` | Kategori folder: `COVER`, `NEWS`, `FINALIST`, `ITM`, `VIDEO`, `ACADEMY`, `PARTNER`. |

---

### B. Editorial, Event, Video & Academy Entities (`mst_*` & `trx_*`)

#### `mst_cover_issues` (Edisi & Arsip Sampul Majalah)
| Field | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key edisi sampul. |
| `edition_title` | `VARCHAR(120)` | No | - | Contoh: *Edisi September 2026 — Grand Final*. |
| `issue_month` | `VARCHAR(7)` | No | - | Format `YYYY-MM` (contoh: `2026-09`). |
| `cover_asset_id` | `UUID` | No | - | FK ke `mst_media_assets.id`. |
| `is_special_highlight` | `BOOLEAN` | No | `FALSE` | Ditampilkan ukuran besar 2x2 dengan badge *Edisi Spesial*. |
| `is_featured_hero` | `BOOLEAN` | No | `FALSE` | Masuk ke kipas sampul di blok `HERO_MAGAZINE`. |
| `summary` | `TEXT` | Yes | `NULL` | Ringkasan Cover Story & daftar juara trio. |
| `status` | `ENUM` | No | `'PUBLISHED'` | Enum: `'DRAFT'`, `'PUBLISHED'`. |

#### `mst_categories` & `trx_articles` (Rubrik & Artikel Berita)
| Field (`trx_articles`) | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key artikel. |
| `title` | `VARCHAR(200)` | No | - | Judul berita editorial. |
| `slug` | `VARCHAR(160)` | No | - | Slug unik untuk halaman `/berita/:slug`. |
| `primary_category_id` | `UUID` | No | - | FK ke `mst_categories.id` (Fashion, Lifestyle, Events, Wisata, Sports, Zodiak, Hobi, Artis, dll.). |
| `tags_json` | `JSONB` | No | `'[]'` | Array tag tambahan. |
| `featured_asset_id` | `UUID` | No | - | FK ke `mst_media_assets.id`. |
| `excerpt` | `TEXT` | No | - | Ringkasan singkat di kartu berita. |
| `body_html` | `TEXT` | No | - | Konten lengkap artikel (mendukung galeri foto & embed video). |
| `credit_source` | `VARCHAR(160)` | Yes | `NULL` | Kredit penulis / sumber berita (mis. *Redaksi*, *WARNA+ID*). |
| `external_source_url` | `TEXT` | Yes | `NULL` | Tautan sumber asli opsional. |
| `is_headline` | `BOOLEAN` | No | `FALSE` | Tampil di slider headline atas portal berita. |
| `status` | `ENUM` | No | `'DRAFT'` | Enum: `'DRAFT'`, `'PUBLISHED'`, `'ARCHIVED'`. |
| `published_at` | `TIMESTAMP` | Yes | `NULL` | Tanggal tayang artikel. |

#### `mst_events`, `mst_videos`, `mst_academy_classes` & `mst_partners`
- `mst_events`: Menyimpan Event Utama (seperti **ITM 2027**: tanggal countdown, lokasi, Golden Ticket, tab kategori & persyaratan JSON, materi poster) dan Agenda Liputan (`event_type`: `'FLAGSHIP_CONTEST'` | `'COVERAGE_AGENDA'`).
- `mst_videos`: Menyimpan Galeri Video terkelompok (`group_slug`: `'itm'`, `'gt'`, `'ac'`, `'ms'`, `source_type`: `'SELF_HOSTED_MP4'` | `'YOUTUBE_LINK'`, `video_url`, `poster_asset_id`, `duration_label`).
- `mst_academy_classes`: Menyimpan program **YAPMI Academy** (`class_code`, `title`, `level_badge`, `schedule_text`, `curriculum_json`, `promo_text`, `wa_register_url`, `poster_asset_id`).
- `mst_partners`: Menyimpan slot **Mitra Edisi / Sponsor** (`partner_name`, `headline`, `description`, `products_json`, `cta_buy_wa`, `cta_reseller_wa`, `banner_asset_id`, `is_active`).

---

### C. Paid Voting Engine & Newsletter (`mst_*` & `trx_*`)

#### `mst_vote_campaigns`, `mst_contestants` & `mst_vote_packages`
| Entitas | Field Kunci | Keterangan |
| :--- | :--- | :--- |
| `mst_vote_campaigns` | `id`, `title`, `starts_at`, `ends_at`, `price_per_vote`, `status` (`'UPCOMING'`, `'OPEN'`, `'CLOSED'`) | Periode resmi pemilihan (contoh: *Pemilihan Cover 2027*). |
| `mst_contestants` | `id`, `campaign_id`, `category` (`'COVER_BOY'`, `'COVER_GIRL'`, `'COVER_KIDS'`), `contestant_number`, `full_name`, `city`, `poster_asset_id`, `total_votes` (`INTEGER`, read-only dari webhook), `is_active` | Profil & poster finalis per kategori. |
| `mst_vote_packages` | `id`, `campaign_id`, `vote_count`, `label`, `badge_text`, `sort_order` | Pilihan paket cepat di modal vote (mis. 5, 10, 25, 50, 100 vote). |

#### `trx_vote_orders` & `trx_vote_payments` (Transaksi Voting Berbayar)
| Field (`trx_vote_orders`) | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key order vote. |
| `order_code` | `VARCHAR(40)` | No | - | Kode unik: `VOTE-YYYYMM-XXXXXX`. |
| `campaign_id` | `UUID` | No | - | FK ke `mst_vote_campaigns.id`. |
| `contestant_id` | `UUID` | No | - | FK ke `mst_contestants.id`. |
| `voter_name` | `VARCHAR(100)` | No | - | Nama pendukung (guest checkout). |
| `voter_whatsapp` | `VARCHAR(20)` | No | - | Nomor WA untuk bukti vote. |
| `voter_email` | `VARCHAR(120)` | No | - | Email untuk kuitansi vote. |
| `vote_qty` | `INTEGER` | No | `1` | Jumlah suara yang dibeli (`1`–`10000`). |
| `unit_price` | `DECIMAL(12,2)` | No | - | Harga per suara saat checkout. |
| `admin_fee` | `DECIMAL(10,2)` | No | `0.00` | Biaya Payment Gateway (QRIS/VA/e-Wallet). |
| `total_amount` | `DECIMAL(14,2)` | No | - | Total bayar (`vote_qty * unit_price + admin_fee`). |
| `payment_method` | `ENUM` | No | - | Enum: `'QRIS'`, `'EWALLET_GOPAY'`, `'EWALLET_OVO'`, `'EWALLET_DANA'`, `'VA_BNI'`, `'VA_BCA'`, `'VA_MANDIRI'`. |
| `status` | `ENUM` | No | `'PENDING_PAYMENT'` | Enum: `'PENDING_PAYMENT'`, `'PAID'`, `'EXPIRED'`, `'FAILED'`, `'REFUNDED'`. |
| `expires_at` | `TIMESTAMP` | No | - | Batas waktu bayar (15 menit sejak checkout). |
| `paid_at` | `TIMESTAMP` | Yes | `NULL` | Waktu settlement terkonfirmasi webhook PG. |

#### `trx_newsletter_subscribers` & `log_audit_trails`
- `trx_newsletter_subscribers`: `id`, `email` (unique), `subscribed_at`, `status` (`'ACTIVE'`, `'UNSUBSCRIBED'`).
- `log_audit_trails`: `id`, `actor_user_id`, `action_name`, `target_entity`, `target_id`, `before_json`, `after_json`, `ip_address`, `created_at` (*immutable*).

---

## 🔄 3. Diagram State Machine Status Utama

### A. Siklus Hidup Transaksi Paid Voting (`trx_vote_orders.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : Voter Checkout (Timer 15 Menit)
    PENDING_PAYMENT --> PAID : Webhook PG Terverifikasi (Idempoten + Increment total_votes)
    PENDING_PAYMENT --> EXPIRED : Melewati expires_at (15 Menit)
    PENDING_PAYMENT --> FAILED : Pembayaran Ditolak PG
    PAID --> REFUNDED : Refund Resmi oleh SUPER_ADMIN / EVENT_FINANCE (Decrement + Audit Log)
    EXPIRED --> [*]
    FAILED --> [*]
    REFUNDED --> [*]
```

### B. Siklus Hidup Publikasi Halaman & Artikel (`mst_pages.status` & `trx_articles.status`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Admin / Editor Membuat Halaman atau Artikel
    DRAFT --> PUBLISHED : Klik Publish (Tampil di Portal Publik & Menu Aktif)
    PUBLISHED --> DRAFT : Unpublish untuk Revisi Besar
    PUBLISHED --> ARCHIVED : Arsipkan (404 / Redirect di Publik, Data Tetap Tersimpan)
    ARCHIVED --> DRAFT : Restore ke Draft
```
