# 🧩 Modul 02: Dynamic Multi-Page & Structured Section Builder

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_pages`, `mst_page_sections`, `mst_media_assets`, `log_audit_trails`)  
> 👥 Aktor Pengguna: `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Manage), `PUBLIC_VISITOR` (Render Published)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Mengubah konsep *1 HTML statis* menjadi **Multi-Page CMS** di mana admin bebas membuat halaman baru apa saja (`/:slug`) dan menyusun isinya dari **16 Blok Editorial Terstruktur (*Structured Sections*)**. Pendekatan ini menjaga agar tampilan khas Majalah MODEL Indonesia tetap rapi, responsif, dan konsisten meskipun diedit oleh tim non-teknis.

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-02-01` | **Daftar Halaman Website** | `/admin/pages` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop High-Density |
| `MNU-02-02` | **Structured Section Builder** | `/admin/pages/:pageId/builder` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop High-Density (3-Column Workspace) |
| `MNU-02-03` | **Public Dynamic Page Renderer** | `/` & `/:slug` | `PUBLIC_VISITOR`, `VOTER` | Responsive Web |

---

## 🔄 3. Alur Kerja Utama (Membuat Halaman Baru & Publish ke Menu)

```mermaid
flowchart LR
    A["Admin Buat Halaman Baru<br/>(/admin/pages)"] --> B["Set Title, Slug & SEO<br/>(status = DRAFT)"]
    B --> C["Susun Blok di Section Builder<br/>(mst_page_sections)"]
    C --> D["Klik Preview Draft<br/>(Token Preview Sementara)"]
    D --> E{"Sudah Sesuai?"}
    E -- Belum --> C
    E -- Ya --> F["Klik Publish<br/>(status = PUBLISHED)"]
    F --> G["Tautkan ke Menu di /admin/menus<br/>& Langsung Aktif di /:slug"]
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Structured Section Builder (`PAGE-M02-01`)
* **Route URL:** `/admin/pages/:pageId/builder`
* **Role Akses:** `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Manage — tidak bisa hapus halaman `is_homepage = TRUE`)
* **Viewport:** Desktop High-Density (`≥ 1280px`, 3-Kolom: Katalog Blok | Canvas Urutan | Inspector Form)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m02-page-builder.svg" alt="Wireframe Structured Section Builder" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Katalog 16 Blok (`mst_page_sections.section_type`)
1. **Kolom Kiri — Katalog Blok Editorial:**
   - `HERO_MAGAZINE` (Judul edisi, tag, 2 tombol CTA, 3 metrik, kipas sampul otomatis dari `mst_cover_issues`).
   - `TICKER_STRIP` (Banner CTA pasang iklan WA + 3 baris *running text* dari `mst_site_settings`).
   - `ABOUT_STATS` (Statement editorial + 4 metrik statis + 1 *live visitor counter*).
   - `COVER_FEATURED` & `COVER_ARCHIVE` (Sampul utama + arsip grid bulanan).
   - `NEWS_GRID` (Slider headline + grid berita terfilter kategori & jumlah tampil).
   - `COVER_CONTEST_BAND` & `VOTE_PANEL` (Band biru Pemilihan Cover + panel voting & leaderboard).
   - `ITM_SHOWCASE`, `VIDEO_GALLERY`, `EVENT_AGENDA`, `ACADEMY_CLASSES`, `PARTNER_PROMO`, `CONTACT_NEWSLETTER`.
   - `RICH_TEXT_EDITORIAL` & `PHOTO_GALLERY` (Untuk halaman custom seperti `/privacy-policy`, `/media-kit`, `/tentang`).
2. **Kolom Tengah — Canvas Susunan Section:** *Drag-and-drop* `sort_order`, toggle `is_visible` (`ON`/`OFF`), duplikasi blok, dan hapus blok.
3. **Kolom Kanan — Inspector Konfigurasi Blok & SEO Halaman:** Form terstruktur sesuai skema `config_json` tiap `section_type`, input `anchor_id`, serta panel SEO (`slug`, `seo_title`, `seo_description`, `og_image_asset_id`).

#### UI States
- **Empty State:** Halaman baru menampilkan 3 tombol template awal (*Template Beranda*, *Template Artikel/Info*, *Halaman Kosong*).
- **Preview Mode:** Tombol `Preview Draft` membuka tab baru `/:slug?preview_token=<jwt>` dengan banner atas *"MODE PRATINJAU DRAFT — Belum Tayang ke Publik"*.
- **Error State:** Validasi menolak slug duplikat atau slug terlarang (*reserved routes*: `admin`, `api`, `berita`, `assets`).

#### Side Effects
- Perubahan status ke `PUBLISHED` mengisi `mst_pages.published_at = NOW()`, memperbarui sitemap XML otomatis, dan menulis audit trail.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Proteksi Homepage Tunggal:** Hanya boleh ada tepat 1 halaman dengan `is_homepage = TRUE`. Mengubah halaman lain menjadi homepage otomatis menonaktifkan flag `is_homepage` pada halaman sebelumnya dalam 1 transaksi database.
2. **Proteksi Reserved Slugs:** Slug `admin`, `api`, `login`, `assets`, dan `berita` dilarang dipakai sebagai custom page slug agar tidak menabrak rute sistem.

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `EDITOR_REDAKSI` membuat halaman `/media-kit` dengan 2 blok (`RICH_TEXT_EDITORIAL` dan `CONTACT_NEWSLETTER`) berstatus `DRAFT`, **When** pengunjung publik mengakses `/media-kit`, **Then** sistem menampilkan `404 Not Found`; namun saat `EDITOR_REDAKSI` membuka dengan `preview_token` valid, halaman tampil lengkap.
- **Given** admin menekan `Publish` pada `/media-kit`, **When** pengunjung membuka `/media-kit`, **Then** halaman ter-render sesuai urutan `sort_order` dengan meta SEO dari `mst_pages`.
