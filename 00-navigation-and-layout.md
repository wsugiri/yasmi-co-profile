# 🧭 00 - Peta Navigasi & Arsitektur Menu Global (Navigation & Layout)

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](index.md)**  
> 🖥️ Lingkup Sistem: 2 Shell Utama — **Shell A: Public Multi-Page Magazine Portal** (Menu & Halaman 100% dari CMS) dan **Shell B: Desktop Backoffice CMS (`/admin`)**

---

## 🌐 1. Shell A — Public Multi-Page Magazine Portal (`PUBLIC_VISITOR` & `VOTER`)

Berbeda dari prototipe HTML tunggal, website publik kini bersifat **Multi-Page** dengan **Global Header & Footer yang dirender dinamis** dari `mst_site_settings` dan `mst_menus`. Admin bebas menambah, mengganti nama, menyembunyikan, atau mengurutkan ulang menu tanpa mengubah kode.

### Guardrail Menu Horizontal Anti-Wrap (Desktop & Responsive Header)
Karena item menu topbar bersifat dinamis dari CMS, sistem **wajib menerapkan aturan *Single-Row No-Wrap*** agar header tidak pernah patah menjadi 2 baris atau menabrak logo/tombol CTA:
1. **Strict Single-Row Styling:** Seluruh tautan di navbar horizontal wajib menggunakan `white-space: nowrap` dan `flex-shrink: 0` di dalam kontainer 3-zona tetap: `[Logo Kiri] — [Menu Tengah Flex] — [CTA Kanan]`.
2. **Priority+ Overflow (`Lainnya ▾`) Otomatis (`≥ 1024px`):** Menggunakan deteksi lebar ruang tersedia (*ResizeObserver*), jika jumlah menu yang dibuat admin melebihi lebar layar (mis. laptop `1024px–1280px` atau admin menambah > 7 item top-level), item berlebih secara otomatis dikelompokkan ke dropdown **`Lainnya ▾`** di ujung kanan menu (item dengan `mst_menus.is_pinned = TRUE` selalu diprioritaskan tetap tampil di luar).
3. **Validasi & Soft-Limit di `/admin/menus`:** Panjang label item `HEADER` dibatasi maksimal **24 karakter** agar ringkas, dan CMS menampilkan banner saran otomatis apabila item top-level `HEADER` melebihi **7 item** (*"Gunakan sub-menu dropdown agar navigasi tetap bersih"*).
4. **Responsive Drawer (`< 1024px`):** Pada layar tablet potret & mobile, menu horizontal beralih ke tombol **Hamburger + Slide-Over Drawer** ber-accordion untuk sub-menu dropdown, sementara Logo dan tombol CTA utama tetap berada dalam 1 baris rapi.

### Struktur Default Halaman Publik (Bisa Dikustomisasi dari `/admin`)

| Route URL | Halaman (`mst_pages`) | Blok Utama (*Structured Sections*) | Viewport & Ergonomi |
| :--- | :--- | :--- | :--- |
| `/` | **Beranda (Homepage)** | `HERO_MAGAZINE` (kipas 6 sampul + stempel), `TICKER_STRIP` (3 baris), `ABOUT_STATS` (statistik + live visitor counter), `COVER_FEATURED`, `NEWS_GRID` (ringkasan terbaru), `COVER_CONTEST_BAND` (teaser Vote), `PARTNER_PROMO`, `CONTACT_NEWSLETTER`. | Desktop & Mobile Responsive (Sticky CTA `Vote Sekarang` + Mobile Drawer Menu). |
| `/cover` | **Arsip Sampul & Cover Story** | `COVER_FEATURED` (Edisi Utama + Trio Juara) + `COVER_ARCHIVE` (Edisi Spesial 2x2 + grid arsip bulanan + lightbox). | Responsive Grid + Zoom Lightbox. |
| `/berita` & `/berita/:slug` | **Portal Berita & Artikel Penuh** | `NEWS_GRID` (Headline slider + filter 18+ kategori) dan halaman baca penuh SEO-friendly `/berita/:slug` (galeri foto, kredit, embed video, artikel terkait, tombol share). | Reading-optimized typography (`max-width: 780px` pada detail artikel). |
| `/vote` | **Pemilihan Cover & Paid Voting** | `COVER_CONTEST_BAND` + `VOTE_PANEL` (Tab Cover Boy / Girl / Kids, panduan 4 langkah, grid poster finalis, Live Leaderboard Sidebar, Modal Checkout 4-Langkah QRIS/VA/E-Wallet). | **Mobile-First Checkout** (`≥ 48x48px` tombol paket vote, zero-login). |
| `/itm` | **Indonesia Top Model (Event Utama)** | `ITM_SHOWCASE` (Golden Ticket card, Countdown hari-jam-menit-detik, Tab Peragawan/Peragawati vs Mom & Kids, daftar syarat, formulir, poster & materi acara). | Responsive Split Grid + Lightbox Materi. |
| `/video` | **Galeri Video & MStyle TV** | `VIDEO_GALLERY` (Filter grup: ITM, Golden Ticket, YAPMI Academy, MStyle TV YouTube card & self-hosted MP4). | Adaptive Video Grid (`playsinline`, lazy metadata). |
| `/events` | **Agenda & Liputan Acara** | `EVENT_AGENDA` (Daftar tanggal, lokasi, kategori liputan acara). | Clean List Cards. |
| `/academy` | **YAPMI Academy** | `ACADEMY_CLASSES` (Kartu Basic Class & Advanced Class, jadwal Sabtu, kurikulum, promo aktif, CTA WhatsApp pendaftaran). | 2-Column Desktop / Stacked Mobile. |
| `/tentang` | **Tentang Kami & Kontak Redaksi** | `ABOUT_STATS` + `CONTACT_NEWSLETTER` + Susunan Redaksi lengkap & Rekening Resmi. | Editorial Profile Layout. |
| `/:custom-slug` | **Halaman Custom Buatan Admin** | Bebas disusun dari kombinasi blok mana saja di `mst_page_sections` (contoh: `/media-kit`, `/privacy-policy`, `/audisi-daerah`, `/sponsor`). | Mengikuti layout blok terstruktur. |

---

## 🖥️ 2. Shell B — Desktop Backoffice CMS (`/admin`)

Dioptimalkan untuk layar desktop/laptop (`≥ 1280px`) dengan **Left Sidebar** yang memfilter menu secara otomatis berdasarkan `mst_users.role` (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`).

### Alur Masuk (`/admin/login`)
- Pengguna wajib login menggunakan `email` + `password`.
- Setelah sesi aktif, sistem mengarahkan ke `/admin/dashboard` (atau `/admin/voting/orders` bagi `EVENT_FINANCE`).
- Tombol **"Lihat Website ↗"** selalu tersedia di topbar untuk membuka portal publik atau pratinjau halaman `DRAFT`.

### Struktur Menu Sidebar `/admin` per Role

| # | Kelompok & Menu Sidebar | Route URL | `SUPER_ADMIN` | `EDITOR_REDAKSI` | `EVENT_FINANCE` |
| :-: | :--- | :--- | :---: | :---: | :---: |
| 1 | **📊 Dashboard Ringkasan** | `/admin/dashboard` | ✅ | ✅ | ✅ |
| | *— Tampilan & Struktur Website —* | | | | |
| 2 | **🧩 Halaman & Section Builder** | `/admin/pages` | ✅ Full | ✅ Manage | ❌ |
| 3 | **🧭 Menu & Navigasi (Header/Footer)** | `/admin/menus` | ✅ Full | 👁️ Read | ❌ |
| 4 | **🎨 Tampilan, Tema, Ticker & Redaksi** | `/admin/appearance` | ✅ Full | ✅ Ticker/Redaksi | ❌ |
| | *— Konten Editorial —* | | | | |
| 5 | **📖 Edisi & Arsip Cover** | `/admin/covers` | ✅ Full | ✅ Full | 👁️ Read |
| 6 | **📰 Artikel Berita & Kategori** | `/admin/articles` | ✅ Full | ✅ Full | ❌ |
| 7 | **🖼️ Media Library (Foto & Video)** | `/admin/media` | ✅ Full | ✅ Full | ✅ Upload Finalis |
| | *— Event, Voting & Academy —* | | | | |
| 8 | **🏆 Pemilihan Cover & Finalis** | `/admin/voting/campaigns` | ✅ Full | ✅ Finalis | ✅ Full |
| 9 | **💳 Transaksi Vote & Rekonsiliasi PG** | `/admin/voting/orders` | ✅ Full | ❌ | ✅ Full |
| 10 | **📅 Event ITM, Agenda & Galeri Video** | `/admin/events` | ✅ Full | ✅ Full | ✅ ITM |
| 11 | **🎓 Kelas YAPMI Academy** | `/admin/academy` | ✅ Full | ✅ Full | 👁️ Read |
| | *— Monetisasi & Sistem —* | | | | |
| 12 | **🤝 Mitra Sponsor, Iklan & Newsletter** | `/admin/partners` | ✅ Full | ✅ Sponsor | 👁️ Read |
| 13 | **👥 Manajemen User & Audit Log** | `/admin/users` & `/admin/audit-logs` | ✅ Full | ❌ | 👁️ Vote Audit |
