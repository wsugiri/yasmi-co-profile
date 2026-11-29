# 🎬 Modul 05: Event Utama (ITM), Agenda Liputan, Galeri Video & YAPMI Academy

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_events`, `mst_videos`, `mst_academy_classes`, `mst_media_assets`)  
> 👥 Aktor Pengguna: `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Full), `EVENT_FINANCE` (Manage ITM), `PUBLIC_VISITOR` (Read)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Mengelola seluruh konten program unggulan YAPMI di luar berita rutin: **Event Utama (Indonesia Top Model / ITM)** lengkap dengan *countdown*, *Golden Ticket*, dan syarat multi-kategori; **Agenda Liputan Acara**; **Galeri Video terkelompok** (termasuk kanal YouTube **MStyle TV** & video MP4); serta **Kelas YAPMI Academy** (*Model Basic Class* & *Model Advanced Class*) beserta CTA pendaftaran WhatsApp.

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-05-01` | **Manajemen Event ITM & Agenda** | `/admin/events` | `SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE` *(ITM)* | Desktop High-Density |
| `MNU-05-02` | **Manajemen Galeri Video** | `/admin/events?tab=videos` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop Grid |
| `MNU-05-03` | **Manajemen YAPMI Academy** | `/admin/academy` | `SUPER_ADMIN`, `EDITOR_REDAKSI` | Desktop High-Density |
| `MNU-05-04` | **Halaman Publik ITM, Video & Academy** | `/itm`, `/video`, `/events`, `/academy` | `PUBLIC_VISITOR`, `VOTER` | Responsive Web |

---

## 🔄 3. Alur Kerja Utama (Pembaruan Program Event & Academy)

```mermaid
flowchart LR
    A["Admin / Editor Perbarui Event ITM,<br/>Video, atau Kelas Academy di /admin"] --> B["Simpan ke mst_events / mst_videos /<br/>mst_academy_classes"]
    B --> C["Otomatis Sinkron ke Blok<br/>ITM_SHOWCASE, VIDEO_GALLERY, ACADEMY_CLASSES"]
    C --> D["Pengunjung Publik Lihat Countdown,<br/>Tonton Video, atau Klik Daftar via WA / Form"]
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Konsol Event ITM, Galeri Video & YAPMI Academy (`PAGE-M05-01`)
* **Route URL:** `/admin/events` & `/admin/academy`
* **Role Akses:** `SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE` *(khusus tab ITM)*
* **Viewport:** Desktop High-Density (`≥ 1280px`)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m05-events-academy.svg" alt="Wireframe Event ITM, Video & YAPMI Academy" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Spesifikasi Fitur
1. **Event Utama (`mst_events` dengan `event_type = 'FLAGSHIP_CONTEST'`):**
   - Pengaturan tanggal target *countdown* (`starts_at`), lokasi, banner *Golden Ticket* (toggle aktif/nonaktif), link formulir pendaftaran online, dan tab kategori dinamis (contoh: *Peragawan & Peragawati* vs *Mom & Kids* lengkap dengan daftar syarat berurutan dan galeri poster/roll banner).
2. **Agenda Liputan (`event_type = 'COVERAGE_AGENDA'`):** CRUD tanggal ringkas, nama acara, lokasi, dan badge kategori (*Fashion*, *Lifestyle*, *Budaya*, *Pemilihan*).
3. **Galeri Video (`mst_videos`):** Pengelompokan tab (`itm`, `gt`, `ac`, `ms`), pilihan sumber `SELF_HOSTED_MP4` (dengan poster thumbnail & `preload="metadata"`) atau `YOUTUBE_LINK` (kartu highlight MStyle TV).
4. **YAPMI Academy (`mst_academy_classes`):** CRUD kelas (*Model Basic Class*, *Model Advanced Class*), warna tag kelas, jadwal rutin, daftar kurikulum, teks promo aktif, poster kelas, dan tautan *Direct WhatsApp* pendaftaran.

#### UI States
- **Event Passed State:** Jika `NOW() > mst_events.starts_at` pada event *countdown*, widget menampilkan *"Acara Sedang / Telah Berlangsung"* secara otomatis tanpa angka minus.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Satu Video Aktif Bersamaan di Publik:** Pada halaman `/video`, memutar satu elemen `<video>` otomatis mem-pause video lain yang sedang berjalan agar audio tidak bertabrakan.
2. **Validasi URL Eksternal:** Link pendaftaran Google Form dan link YouTube wajib divalidasi format `https://` sebelum disimpan.

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `EDITOR_REDAKSI` memperbarui promo `Model Basic Class` di `/admin/academy`, **When** pengunjung membuka `/academy`, **Then** kartu Basic Class langsung menampilkan teks promo terbaru dan tombol WA dengan pesan pre-filled yang sesuai.
- **Given** tanggal target `ITM 2027` telah lewat, **When** pengunjung membuka `/itm`, **Then** countdown tidak menampilkan angka negatif melainkan status acara yang sesuai.
