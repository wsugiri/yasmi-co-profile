# ⚙️ Majalah MODEL Indonesia (YAPMI) — App Developer Guide

Dokumentasi teknis untuk direktori implementasi `app/` (`backend/` + `frontend/`) sesuai cetak biru [index.md](../index.md) dan [00-data-dictionary.md](../00-data-dictionary.md).

---

## 📁 Struktur Direktori

```text
app/
├── backend/
│   ├── .env / .env.example          # PORT, DB_DATA (MySQL), JWT_SECRET, CORS_ORIGIN
│   └── src/
│       ├── app.js                   # Express app + CORS + JWT middleware
│       ├── server.js                # Local dev server (port 4002)
│       ├── lambda.js                # AWS Lambda handler (serverless-http)
│       ├── db/
│       │   ├── pool.js              # MySQL connection pool (mysql2/promise via DB_DATA)
│       │   ├── migrate.js           # DDL seluruh tabel mst_*, trx_*, log_*
│       │   └── seed.js              # Seed awal user RBAC, menu 2-level, cover, berita, voting, musik
│       ├── middleware/
│       │   └── adminAuth.js         # JWT verification & requireAdminRoles(...)
│       └── routes/
│           ├── public.routes.js     # Public bootstrap, voting checkout, idempotent PG webhook, newsletter
│           └── admin.routes.js      # /admin auth, dashboard KPI, appearance+music, menu manager, audit
└── frontend/
    ├── public/assets/               # Foto sampul, finalis, ITM, Academy, logo, lagu-itm-yapmi.mp3
    └── src/
        ├── theme/                   # editorialMagazineTheme.js (Mantine v9) & editorial.css
        ├── auth/                    # rbac.js & adminSession.js (JWT localStorage + adminFetch)
        ├── layouts/                 # ShellAPublicPortal.jsx & ShellBAdminCms.jsx
        ├── pages/                   # PublicDynamicPage.jsx, AdminLoginPage.jsx, AdminCmsPage.jsx
        └── components/
            ├── editorial/           # Hero, Ticker/Stats, Cover, News, Voting, Agenda/Video, ITM/Academy, Music Disc
            └── admin/               # AdminDashboardView, AdminAppearanceView, AdminMenuManagerView
```

---

## 🚀 Perintah Penting

### Database MySQL (`DB_DATA`)
```bash
# 1. Buat database & migrasi seluruh tabel
npm --prefix backend run db:migrate

# 2. Isi data awal (user RBAC, halaman, menu 2-level, cover, berita, finalis, musik)
npm --prefix backend run db:seed
```

### Development & Build
```bash
# Jalankan Backend API (http://localhost:4002)
npm --prefix backend run dev

# Jalankan Frontend Vite (http://localhost:5002, proxy /api -> 4002)
npm --prefix frontend run dev

# Verifikasi Production Build Frontend
npm --prefix frontend run build
```

---

## 🔌 Ringkasan API Endpoint

### Public & Webhook (`/api/public/*`, `/api/webhooks/*`)
- `GET /api/public/bootstrap` — Mengambil seluruh data portal publik (site settings + `music_json`, menu 2-level, halaman + section, arsip cover, kategori, artikel, kampanye voting + finalis + paket, agenda event, video, academy, mitra) dalam satu payload MySQL.
- `GET /api/public/site-config` & `GET /api/public/navigation` — Konfigurasi situs & struktur menu publik.
- `GET /api/public/voting/leaderboard` — Klasemen suara finalis real-time dari `mst_contestants`.
- `POST /api/public/voting/orders` — Membuat order Paid Voting Zero-Login (`PENDING_PAYMENT`) ke `trx_vote_orders` dengan kalkulasi harga & fee server-side.
- `POST /api/webhooks/payment` — Webhook PG idempoten berbasis transaksi MySQL (`SELECT ... FOR UPDATE`), menambah `mst_contestants.total_votes`, menyimpan bukti di `trx_vote_payments`, dan mencatat `log_audit_trails`.
- `POST /api/public/newsletter` — Mendaftarkan email ke `trx_newsletter_subscribers`.

### Protected Backoffice CMS (`/api/admin/*` — Header `Authorization: Bearer <JWT>`)
- `POST /api/admin/auth/login` & `GET /api/admin/auth/me` — Autentikasi JWT terhadap `mst_users`.
- `GET /api/admin/dashboard` — KPI ringkasan operasional & 8 audit trail terakhir.
- `GET /api/admin/appearance` & `PUT /api/admin/appearance` — Kelola identitas, CTA header, Running Text Ticker, **Floating Music Player (`music_json`: On/Off, Autoplay, Volume, Ring Label)**, dan tema warna global (khusus `SUPER_ADMIN`).
- `GET /api/admin/menus` & `PUT /api/admin/menus` — Kelola struktur menu 2-level dengan validasi label HEADER ≤ 24 karakter & kedalaman maksimal 2 level (`SUPER_ADMIN`).
- `GET /api/admin/voting/orders` — Daftar transaksi Paid Voting (`SUPER_ADMIN`, `EVENT_FINANCE`).
- `GET /api/admin/audit-logs` — Jejak audit append-only (`SUPER_ADMIN`, `EVENT_FINANCE`).
