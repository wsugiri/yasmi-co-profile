# 📰 Modul 03: Editorial CMS — Arsip Cover, Berita & Media Library

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_cover_issues`, `mst_categories`, `trx_articles`, `mst_media_assets`)  
> 👥 Aktor Pengguna: `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Full), `PUBLIC_VISITOR` (Read)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Menggantikan array JavaScript `const NEWS=[...]` dan daftar gambar statis pada referensi HTML dengan **Editorial CMS** lengkap. Tim redaksi dapat menerbitkan artikel berita baru di 18+ rubrik, mengunggah sampul edisi bulanan, mengatur *focal point* wajah agar foto model tidak terpotong di grid, serta menyajikan halaman baca artikel penuh yang ramah SEO (`/berita/:slug`).

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-03-01` | **Manajemen Artikel & Rubrik** | `/admin/articles` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop High-Density |
| `MNU-03-02` | **Manajemen Edisi & Arsip Cover** | `/admin/covers` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop High-Density |
| `MNU-03-03` | **Media Library Terpusat** | `/admin/media` | `SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE` | Desktop Grid |
| `MNU-03-04` | **Portal Berita & Detail Artikel Publik** | `/berita` & `/berita/:slug` | `PUBLIC_VISITOR`, `VOTER` | Responsive Web |

---

## 🔄 3. Alur Kerja Utama (Publikasi Berita & Arsip Cover)

```mermaid
flowchart LR
    A["Upload Foto ke Media Library<br/>(Auto WebP + Focal Point)"] --> B["Tulis Artikel di /admin/articles<br/>(trx_articles: DRAFT)"]
    B --> C["Pilih Rubrik, Tag, Kredit<br/>& Toggle is_headline"]
    C --> D["Klik Publish<br/>(status = PUBLISHED)"]
    D --> E["Otomatis Tampil di /berita,<br/>Blok NEWS_GRID & /berita/:slug"]
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Manajemen Artikel, Cover & Media Library (`PAGE-M03-01`)
* **Route URL:** `/admin/articles` & `/admin/covers`
* **Role Akses:** `SUPER_ADMIN`, `EDITOR_REDAKSI`
* **Viewport:** Desktop High-Density (`≥ 1280px`)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m03-editorial-cms.svg" alt="Wireframe Editorial CMS" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Spesifikasi Fitur
1. **Tabel Artikel (`trx_articles`):** Pencarian judul, filter rubrik (`mst_categories`), filter status (`DRAFT`, `PUBLISHED`, `ARCHIVED`), toggle cepat `★ Headline` (`is_headline`).
2. **Editor Artikel & Focal Point Picker:**
   - Upload/pilih gambar utama dari `mst_media_assets` dengan titik klik *Focal Point* (`focal_point`, mis. `center 22%`) agar wajah model/artis selalu pas di kartu berita.
   - Rich text editor mendukung subjudul, kutipan, galeri foto multi-gambar, kredit sumber (`credit_source`), tautan eksternal (`external_source_url`), dan embed video.
3. **Manajemen Arsip Cover (`mst_cover_issues`):**
   - Form edisi (`edition_title`, `issue_month`, `cover_asset_id`, `summary`).
   - Toggle `is_featured_hero` (maksimal 6 sampul terbaru untuk kipas di blok `HERO_MAGAZINE`) dan `is_special_highlight` (kartu sorotan 2×2 di blok `COVER_ARCHIVE`).
4. **Halaman Baca Artikel Publik (`/berita/:slug`):**
   - Menampilkan gambar penuh, badge kategori/tag, judul, tanggal & kredit, isi lengkap, galeri foto dengan lightbox, tombol bagikan (WhatsApp/Copy Link), dan 3 artikel terkait (*Baca juga*).

#### UI States
- **Empty State:** Jika filter rubrik di publik belum memiliki artikel, tampilkan *"Belum ada berita pada rubrik ini — lihat semua berita"*.
- **Error State:** Validasi menolak upload file non-media atau ukuran > 10 MB untuk foto / > 100 MB untuk video MP4.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Auto-Slug Unik:** Slug artikel dihasilkan otomatis dari judul dan menambahkan sufiks angka jika terjadi bentrok (`-2`, `-3`).
2. **Proteksi Hapus Media Terpakai:** Aset di `mst_media_assets` yang sedang dipakai oleh artikel/cover/finalis aktif tidak dapat dihapus permanen sebelum relasinya dilepas (mencegah *broken image*).

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `EDITOR_REDAKSI` menerbitkan artikel baru pada rubrik `Fashion` dengan `is_headline = TRUE`, **When** pengunjung membuka `/berita`, **Then** artikel langsung tampil di slider headline atas dan memiliki halaman mandiri di `/berita/:slug` dengan OpenGraph image yang sesuai.
- **Given** `EDITOR_REDAKSI` menandai 6 edisi sampul dengan `is_featured_hero = TRUE`, **When** halaman beranda `/` dirender, **Then** blok `HERO_MAGAZINE` menampilkan keenam sampul tersebut dalam efek kipas lengkap dengan lightbox.
