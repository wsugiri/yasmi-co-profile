# 🎨 Modul 01: Site Appearance, Brand Identity & Dynamic Menu Manager

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_site_settings`, `mst_menus`, `mst_pages`, `mst_media_assets`, `log_audit_trails`)  
> 👥 Aktor Pengguna: `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Ticker/Redaksi & Read-Only Menu)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Modul ini menjadi pusat kendali tampilan global website **Majalah MODEL Indonesia** sehingga admin dapat mengubah logo, palet warna brand, tombol CTA header, *running text ticker*, susunan redaksi, kontak, serta seluruh struktur menu header (termasuk dropdown) dan footer langsung dari `/admin` — tanpa menyentuh kode dan **dijamin tidak pernah merusak layout navbar horizontal (*anti-wrap*)**.

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-01-01` | **Menu & Navigation Manager** | `/admin/menus` | `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Read-Only) | Desktop High-Density |
| `MNU-01-02` | **Tampilan, Tema, Ticker & Redaksi** | `/admin/appearance` | `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Ticker & Redaksi) | Desktop High-Density |

---

## 🔄 3. Alur Kerja Utama (Update Menu Horizontal & Live Anti-Wrap Check)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as SUPER_ADMIN
    participant CMS as /admin/menus
    participant API as Backend CMS API
    participant DB as mst_menus & log_audit_trails
    participant Pub as Portal Publik Header

    Admin->>CMS: Tambah/Reorder menu HEADER + set is_pinned & parent_id
    CMS->>CMS: Validasi panjang label <= 24 char & hitung soft-limit <= 7 item
    CMS->>CMS: Render Live Preview Single-Row Header (1280px & 1024px)
    Admin->>CMS: Klik [Simpan & Terapkan Global]
    CMS->>API: PUT /api/admin/menus/reorder-and-save
    API->>DB: Update mst_menus + Insert log_audit_trails
    API-->>CMS: 200 OK + Invalidate Cache Public Navbar
    Pub->>API: GET /api/public/navigation
    Pub->>Pub: Render 1 baris (white-space: nowrap) + auto-group overflow ke "Lainnya ▾"
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Menu & Navigation Manager (`PAGE-M01-01`)
* **Route URL:** `/admin/menus`
* **Role Akses:** `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Read-Only)
* **Viewport:** Desktop High-Density (`≥ 1280px`)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m01-appearance-menu.svg" alt="Wireframe Menu & Navigation Manager" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Spesifikasi Fitur
1. **Live Single-Row Header Preview:** Mensimulasikan tampilan navbar publik pada lebar `1280px` dan `1024px`, menampilkan secara langsung item mana yang otomatis masuk ke dropdown **`Lainnya ▾`**.
2. **Tab Lokasi Menu (`mst_menus.location`):** `HEADER`, `FOOTER_COL_1`, `FOOTER_COL_2`, `FOOTER_COL_3`.
3. **Drag-and-Drop Tree Editor (Maks. 2 Level):** Mendukung pembuatan menu induk + sub-menu dropdown (`parent_id`), toggle visibilitas (`is_visible`), dan toggle **`PINNED` (`is_pinned`)**.
4. **Form Inspector Item Menu:**
   - `label`: Wajib diisi, maksimal **24 karakter** untuk lokasi `HEADER` (maks. 40 karakter untuk `FOOTER`).
   - `link_type`: Pilihan `INTERNAL_PAGE` (dropdown memilih `mst_pages` berstatus `PUBLISHED`), `CATEGORY_FILTER` (memilih `mst_categories`), `EXTERNAL_URL` (wajib awalan `https://`), atau `ANCHOR`.
5. **Konfigurasi Global Tema & Redaksi (`/admin/appearance`):**
   - Color picker `theme_tokens_json` (`sky1`, `sky2`, `sky3`, `lime`, `ink`) dengan tombol *Reset ke Default Majalah MODEL*.
   - Media picker untuk `logo_asset_id` dan `stamp_asset_id`.
   - Repeater list untuk `tickers_json` (3 baris running text), `ads_banner_json` (CTA pasang iklan WA), `editorial_board_json` (Susunan Redaksi), dan `contact_info_json`.

#### UI States
- **Empty State:** Jika suatu kolom footer belum memiliki menu, tampilkan kartu *"Belum ada item menu — klik + Tambah Menu"*.
- **Warning State:** Jika item top-level `HEADER` > 7, tampilkan banner kuning informatif (*non-blocking*) bahwa item ekstra akan masuk ke dropdown `Lainnya ▾`.
- **Error State:** Menolak simpan jika `link_type = 'INTERNAL_PAGE'` menunjuk ke halaman `ARCHIVED` atau jika kedalaman nesting > 2 level.

#### Side Effects
- Menyimpan perubahan memicu *cache invalidation* pada endpoint `/api/public/site-config` & `/api/public/navigation`, serta menulis 1 baris *immutable* ke `log_audit_trails`.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Anti-Wrap Mutlak di Frontend Publik:** Komponen navbar publik wajib menerapkan `white-space: nowrap; flex-shrink: 0` dan *ResizeObserver* Priority+ Overflow ke dropdown `Lainnya ▾` pada viewport `≥ 1024px`, serta Hamburger Slide-Over Drawer pada `< 1024px`.
2. **Proteksi Menu Halaman Dihapus/Diarsipkan:** Jika sebuah `mst_pages` diubah menjadi `ARCHIVED`, seluruh `mst_menus` yang mengarah ke `page_id` tersebut otomatis disembunyikan di portal publik (tetap tampil di `/admin/menus` dengan badge peringatan *"Halaman Diarsipkan"*).

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `SUPER_ADMIN` menambahkan 9 item top-level di `HEADER` dengan 3 item berstatus `is_pinned = TRUE`, **When** pengunjung membuka website publik di layar `1280px`, **Then** navbar tetap tampil 1 baris tanpa *wrap*, 3 item `is_pinned` pasti berada di baris utama, dan item berlebih otomatis masuk ke dropdown `Lainnya ▾`.
- **Given** `EDITOR_REDAKSI` mengakses `/admin/menus`, **When** mencoba memanggil `PUT /api/admin/menus`, **Then** sistem menolak dengan `403 Forbidden`, namun tetap mengizinkan `EDITOR_REDAKSI` mengubah `tickers_json` dan `editorial_board_json` di `/admin/appearance`.
