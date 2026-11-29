# 👥 00 - Aktor, Konteks Ergonomi & Matriks RBAC

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](index.md)**  
> 🏡 Lingkup Sistem: Portal Publik Multi-Page & Backoffice CMS `/admin`

---

## 🎭 1. Profil Aktor & Konteks Ergonomi Fisik

Platform ini melayani dua kutub pengguna yang sangat berbeda: **tim internal redaksi & event** yang bekerja di meja kerja desktop melalui `/admin`, serta **pembaca publik & pendukung finalis (*voter*)** yang mayoritas mengakses lewat smartphone dari tautan Instagram/TikTok/WhatsApp:

| Kode Role | Nama Peran | Situasi Fisik Saat Menggunakan Aplikasi | Viewport Utama | Prinsip UI/UX Wajib |
| :--- | :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | **Super Admin / Pemimpin Sistem** | Bekerja di desktop/laptop kantor redaksi. Mengatur arsitektur menu navigasi, tema/warna brand, membuat/menghapus halaman utama, mengelola akun tim `/admin`, serta mengonfigurasi kredensial Payment Gateway. | `Desktop High-Density (/admin)` | Full CMS control, *drag-and-drop* menu & section builder, live preview perubahan tampilan sebelum publish, immutable audit trail. |
| `EDITOR_REDAKSI` | **Editor & Tim Redaksi** | Bekerja di laptop saat liputan atau di ruang redaksi. Menulis & menerbitkan berita, mengunggah sampul edisi baru, memperbarui isi blok halaman, menambah galeri video, agenda acara, dan materi YAPMI Academy. | `Desktop High-Density (/admin)` | Editor artikel cepat dengan auto-save draft, Media Library dengan crop/focal-point gambar, jadwal publikasi (`DRAFT` → `PUBLISHED`), tidak bisa mengutak-atik konfigurasi Payment Gateway atau user admin. |
| `EVENT_FINANCE` | **Admin Event & Keuangan Vote** | Bekerja di desktop saat periode Pemilihan Cover & ITM berlangsung. Memantau arus transaksi vote masuk, melakukan rekonsiliasi settlement Payment Gateway, mengelola daftar finalis & paket harga vote, serta mengekspor laporan suara & pendapatan. | `Desktop High-Density (/admin)` | Tabel transaksi berfilter tinggi, ekspor CSV/Excel audit, dashboard leaderboard real-time, tidak memiliki akses ubah tema/menu website atau hapus artikel redaksi. |
| `VOTER` | **Pendukung Finalis (Voter Publik)** | Membuka tautan dari Instagram Story / WhatsApp di smartphone dengan satu tangan saat mendukung peserta favorit. Tidak mau repot mendaftar akun panjang. | `Mobile Web Checkout (Zero-Login)` | **Zero-Friction Guest Checkout** (cukup Nama, No. WA, Email untuk bukti vote), tombol paket vote besar (`≥ 48x48px`), pembayaran QRIS / e-Wallet / VA selesai < 45 detik. |
| `PUBLIC_VISITOR` | **Pembaca & Pengunjung Publik** | Mengakses dari smartphone atau desktop untuk membaca berita mode, melihat arsip sampul majalah, menonton video MStyle TV, cek syarat ITM/Academy, atau menghubungi redaksi untuk pasang iklan. | `Responsive Web (Mobile & Desktop)` | Muat halaman cepat (*lazy-load* media), navigasi bersih sesuai menu CMS, lightbox foto sampul/poster, CTA WhatsApp 1-klik. |

---

## 🔒 2. Aturan Isolasi Akses & Keamanan (`/admin` Security Rules)

1. **Pemisahan Tegas Portal Publik vs `/admin`:**
   * Seluruh rute `/admin/*` dan endpoint mutasi `/api/admin/*` wajib terproteksi autentikasi **JWT / HttpOnly Session Cookie** (login di `/admin/login`). Pengunjung publik yang mengakses `/admin` tanpa sesi valid otomatis dialihkan ke `/admin/login`.
   * Website publik (`/` dan `/:slug`) hanya dapat membaca data berstatus `PUBLISHED` / `ACTIVE` melalui endpoint read-only `/api/public/*`. Halaman atau artikel berstatus `DRAFT` hanya bisa dipratinjau oleh pengguna `/admin` yang terautentikasi (melalui token preview sementara).
2. **Proteksi Integritas Voting (`Anti-Tampering`):**
   * Perhitungan total suara finalis (`mst_contestants.total_votes`) **hanya boleh bertambah melalui webhook terverifikasi dari Payment Gateway** (`trx_vote_orders.status = 'PAID'`).
   * Bahkan `SUPER_ADMIN` dan `EVENT_FINANCE` **tidak diperbolehkan** mengedit angka `total_votes` secara langsung di database tanpa catatan *adjustment* resmi di `log_audit_trails`.
3. **Audit Trail Wajib (`log_audit_trails`):**
   * Setiap perubahan menu, publikasi/penghapusan halaman, perubahan tema global, pembaruan paket harga vote, dan perubahan hak akses user dicatat secara *immutable* lengkap dengan `actor_user_id`, `action_name`, `before_json`, `after_json`, dan `ip_address`.

---

## 🛡️ 3. Matriks Hak Akses per Modul (RBAC Matrix)

Keterangan Izin:
- `FULL`: Akses penuh (Create, Read, Update, Delete, Publish, Config, Export).
- `MANAGE`: Mengelola konten operasional harian (Create, Update, Publish/Unpublish) tanpa ubah pengaturan sistem.
- `READ_ONLY`: Hanya melihat data & laporan.
- `PUBLIC`: Akses terbuka pada portal publik tanpa login.
- `CHECKOUT`: Akses publik untuk membuat order transaksi & menerima bukti bayar.
- `-`: Akses ditolak (`403 Forbidden`).

| Modul & Kapabilitas Utama | `SUPER_ADMIN` | `EDITOR_REDAKSI` | `EVENT_FINANCE` | `VOTER` | `PUBLIC_VISITOR` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Modul 01: Site Appearance, Brand & Dynamic Menu** |
| • Ubah Warna Tema, Logo, Stempel & Identitas Brand | `FULL` | `-` | `-` | `-` | `PUBLIC` *(Render)* |
| • Kelola Menu Header (Dropdown), CTA & Footer | `FULL` | `READ_ONLY` | `-` | `-` | `PUBLIC` *(Render)* |
| • Kelola Susunan Redaksi, Kontak & Running Ticker | `FULL` | `MANAGE` | `-` | `-` | `PUBLIC` *(Render)* |
| • Manajemen Akun User `/admin` & RBAC | `FULL` | `-` | `-` | `-` | `-` |
| **Modul 02: Dynamic Multi-Page & Section Builder** |
| • Buat/Hapus Halaman Baru (`/:slug`) & Atur SEO | `FULL` | `MANAGE` | `-` | `-` | `PUBLIC` *(Published)* |
| • Susun, Tambah, Edit & Reorder Structured Blocks | `FULL` | `MANAGE` | `-` | `-` | `PUBLIC` *(Published)* |
| • Pratinjau Halaman Berstatus `DRAFT` | `FULL` | `MANAGE` | `READ_ONLY` | `-` | `-` |
| **Modul 03: Editorial CMS (Cover, Berita & Media)** |
| • Kelola Edisi & Arsip Sampul Majalah | `FULL` | `FULL` | `READ_ONLY` | `PUBLIC` | `PUBLIC` |
| • Kelola Artikel Berita, Rubrik Kategori & Tag | `FULL` | `FULL` | `-` | `PUBLIC` | `PUBLIC` |
| • Upload & Organisasi Media Library (Foto/Video) | `FULL` | `FULL` | `MANAGE` | `-` | `-` |
| **Modul 04: Pemilihan Cover & Paid Voting Engine** |
| • Konfigurasi Periode Pemilihan & Paket Harga Vote | `FULL` | `-` | `FULL` | `PUBLIC` | `PUBLIC` |
| • Kelola Data & Poster Finalis (Boy / Girl / Kids) | `FULL` | `MANAGE` | `FULL` | `PUBLIC` | `PUBLIC` |
| • Lakukan Pembelian Vote (QRIS / VA / E-Wallet) | `-` | `-` | `-` | `CHECKOUT` | `CHECKOUT` |
| • Pantau Transaksi Vote, Settlement & Ekspor Audit | `FULL` | `-` | `FULL` | `-` | `-` |
| • Konfigurasi Kredensial Payment Gateway (API Key) | `FULL` | `-` | `READ_ONLY` | `-` | `-` |
| **Modul 05: Event Utama (ITM), Agenda, Video & Academy** |
| • Kelola Event ITM (Countdown, Syarat, Materi) | `FULL` | `FULL` | `MANAGE` | `PUBLIC` | `PUBLIC` |
| • Kelola Agenda Liputan, Galeri Video & YAPMI Academy | `FULL` | `FULL` | `READ_ONLY` | `PUBLIC` | `PUBLIC` |
| **Modul 06: Sponsorship, Newsletter & Audit Log** |
| • Kelola Slot Mitra Edisi (Sponsor) & CTA Iklan WA | `FULL` | `MANAGE` | `READ_ONLY` | `PUBLIC` | `PUBLIC` |
| • Daftar Berlangganan Newsletter & Ekspor Subscriber | `FULL` | `READ_ONLY` | `READ_ONLY` | `PUBLIC` | `PUBLIC` |
| • Akses Immutable Audit Log `/admin` | `FULL` | `-` | `READ_ONLY` *(Vote)* | `-` | `-` |
