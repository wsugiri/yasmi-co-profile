# 📖 Majalah MODEL Indonesia (YAPMI) — Editorial Multi-Page CMS & Paid Voting Hub

Platform resmi **Majalah MODEL Indonesia** & **Yayasan Pembina Model Indonesia (YAPMI, Est. 1986)** — menggabungkan **Portal Publik Editorial Multi-Page**, **Paid Voting Engine (Cover Boy, Cover Girl & Cover Kids 2027)**, dan **Backoffice Editorial Studio CMS (`/admin`)** dalam satu arsitektur terpadu.

---

## ✨ Fitur Utama

### 1. Portal Publik Editorial (`ShellAPublicPortal`) — 100% MySQL-Driven
- **Single-Row Glass Navbar Anti-Wrap:** Mendukung dropdown 2-level (`Kategori ▾`, `YAPMI ▾`), `ResizeObserver` Priority+ Overflow (`Lainnya ▾`), menu `is_pinned`, serta Mobile Slide-Over Drawer.
- **Desain Editorial Magazine:** Gradien Sky Blue (`#0757C4`–`#7CC0FF`), aksen Acid Lime (`#D8F75A`), Deep Ink (`#0E0E10`), tipografi `Inter Tight` + `JetBrains Mono`, efek lipatan sudut majalah (`.mag`), kipas sampul hero, dan rotating issue stamp.
- **Floating Music Disc Player:** Pemutar musik melingkar di pojok kiri bawah (`lagu-itm-yapmi.mp3`) yang dapat dinyalakan/dimatikan (`On/Off`), diatur autoplay, dan volumenya langsung dari `/admin/appearance`.
- **Multi-Page Dinamis:** Beranda (`/`), Arsip Cover (`/cover`), Portal Berita Multi-Rubrik (`/berita?cat=...`), Galeri Video MStyle TV (`/video`), Paid Voting Cover 2027 (`/vote`), Indonesia Top Model 2027 & Golden Ticket (`/itm`), YAPMI Academy (`/academy`), serta Tentang & Susunan Redaksi (`/tentang`).
- **Paid Voting Zero-Login 4-Langkah:** Pilih paket suara → Data pendukung → QRIS/VA (`POST /api/public/voting/orders`) → Verifikasi Webhook PG idempoten (`POST /api/webhooks/payment` dengan `SELECT ... FOR UPDATE`) → Bukti suara & update leaderboard real-time.

### 2. Editorial Studio Backoffice (`/admin`, `ShellBAdminCms`)
- **Autentikasi JWT + 3-Role RBAC (`mst_users`):** `SUPER_ADMIN`, `EDITOR_REDAKSI`, dan `EVENT_FINANCE`.
- **Dashboard KPI Live MySQL:** Ringkasan halaman terbit, artikel, total suara sah, omzet PAID, dan aktivitas terbaru.
- **Site Appearance & Music Studio (`/admin/appearance`):** Kelola identitas situs, CTA navbar, Running Text Ticker multi-baris, pengaturan musik publik On/Off, dan palet warna global (`SUPER_ADMIN`).
- **Dynamic 2-Level Menu Manager (`/admin/menus`):** Tambah menu induk/submenu dropdown, validasi anti-wrap (maks. 24 karakter), toggle `PINNED` & visibilitas, serta ubah urutan langsung ke `mst_menus`.
- **Transaksi Vote & Immutable Audit Log:** Pantau `trx_vote_orders` dan jejak audit append-only `log_audit_trails`.

---

## 🧱 Arsitektur & Tech Stack

| Layer | Teknologi | Port Dev |
|---|---|---|
| **Frontend (`app/frontend/`)** | React 19, Vite, Mantine UI v9, React Router v7, Tabler Icons | `5002` |
| **Backend (`app/backend/`)** | Node.js (ESM), Express, `mysql2/promise`, JWT, `bcryptjs`, AWS Lambda (`serverless-http`) | `4002` |
| **Database** | MySQL 8+ via `DB_DATA` (`mst_*`, `trx_*`, `log_*`) | `3306` |

---

## 🚀 Quick Start (Local Development)

### 1. Konfigurasi Environment Backend
Salin contoh environment dan sesuaikan kredensial MySQL lokal Anda:
```bash
cp app/backend/.env.example app/backend/.env
```
Pastikan variabel wajib di `app/backend/.env` terisi:
```env
PORT=4002
DB_DATA=mysql://root:password@localhost:3306/yasmi_db
JWT_SECRET=your-strong-random-secret
CORS_ORIGIN=http://localhost:5002
```

### 2. Install Dependencies
```bash
npm --prefix app/backend install
npm --prefix app/frontend install
```

### 3. Migrasi & Seed Database MySQL
```bash
npm --prefix app/backend run db:migrate
npm --prefix app/backend run db:seed
```

### 4. Jalankan Backend & Frontend
Jalankan di dua terminal (atau gunakan root script di folder `app/`):
```bash
# Terminal 1 — Backend API (http://localhost:4002)
npm --prefix app/backend run dev

# Terminal 2 — Frontend Portal & CMS (http://localhost:5002)
npm --prefix app/frontend run dev
```

---

## 🔐 Akun Seed `/admin/login` (Development)

Buka `http://localhost:5002/admin/login` (sandi default semua akun seed: `AdminModel2026!`):

| Role | Email | Hak Akses Utama |
|---|---|---|
| `SUPER_ADMIN` | `superadmin@majalahmodel.id` | Full CMS (Tema global, Musik, Menu 2-level, Halaman, Voting, Audit Log) |
| `EDITOR_REDAKSI` | `redaksi@majalahmodel.id` | Konten, Ticker, Musik, Identitas, Halaman & Artikel (tanpa ubah tema global/menu) |
| `EVENT_FINANCE` | `finance@majalahmodel.id` | Dashboard KPI, Transaksi Vote (`trx_vote_orders`), Audit Log khusus transaksi vote |

---

## 📚 Dokumen Spesifikasi & Panduan Lanjutan
- [app/README.md](app/README.md) — Panduan teknis API, struktur folder `app/`, dan perintah build.
- [index.md](index.md) — Master Blueprint & AI Build Roadmap (6 Modul).
- [00-actors-and-rbac.md](00-actors-and-rbac.md) — Matriks Aktor & RBAC.
- [00-data-dictionary.md](00-data-dictionary.md) — Kamus Data (`mst_*`, `trx_*`, `log_*`) & State Machine.
- [00-navigation-and-layout.md](00-navigation-and-layout.md) — Arsitektur 2-Shell & Aturan Anti-Wrap Navbar.
- [AGENTS.md](AGENTS.md) — Aturan operasional pengembangan & referensi project skills.
