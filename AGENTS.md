# 📖 AGENTS.md — Majalah MODEL Indonesia (YAPMI) Multi-Page CMS & Paid Voting Hub

Aturan operasional wajib bagi AI Coding Agent ketika proyek ini dijalankan sebagai **repositori mandiri**.

## 🎯 Peran & Konteks Proyek
Anda bertindak sebagai **Full-Stack Principal Engineer** untuk platform **Majalah MODEL Indonesia (YAPMI)** — sebuah sistem *Company Profile Editorial, Multi-Page CMS (`/admin`), dan Paid Voting Hub* dengan arsitektur:
- **Backend (`app/backend/`):** Node.js (ESM), Express, PostgreSQL, AWS Lambda Handler (`serverless-http`), port dev `4002`.
- **Frontend (`app/frontend/`):** React + Vite + **Mantine UI v9** (tanpa Tailwind), tema Editorial Magazine (`#0B6FE0`, `#D8F75A`, `#0E0E10`), port dev `5002`.

---

## 📌 Aturan Wajib (Mandatory Rules)

### 1. Single Source of Truth (Wajib Baca Sebelum Coding)
Sebelum menambah tabel, endpoint API, form, atau halaman UI, **wajib** merujuk ke dokumen spesifikasi di root repo ini:
- [index.md](index.md) — Master Blueprint & urutan 4 fase build (*AI Build Roadmap*).
- [00-actors-and-rbac.md](00-actors-and-rbac.md) — 5 Aktor (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`, `VOTER`, `PUBLIC_VISITOR`) & Matriks RBAC.
- [00-data-dictionary.md](00-data-dictionary.md) — Nama tabel (`mst_*`, `trx_*`, `log_*`), field, enum, dan State Machine.
- [00-navigation-and-layout.md](00-navigation-and-layout.md) — 2-Shell layout & aturan anti-wrap navbar.
- [00-business-model-and-monetization.md](00-business-model-and-monetization.md) — Arus kas Paid Voting, PG settlement, dan anti-fraud.
- `modules/01-*.md` s/d `modules/06-*.md` — Page Contract & Acceptance Criteria detail.

### 2. Konsistensi Skema & Penamaan (*Strict Data Dictionary Binding*)
- Dilarang mengarang nama kolom atau status baru di luar `00-data-dictionary.md`. Gunakan persis enum yang terdaftar (mis. `trx_vote_orders.status = 'PENDING_PAYMENT' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED'`, `mst_pages.status = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'`).
- Jika ada kebutuhan field baru, perbarui `00-data-dictionary.md` bersamaan dengan perubahan kode.

### 3. Guardrail Menu Horizontal Anti-Wrap (Mutlak)
- Navbar publik (`ShellAPublicPortal`) wajib **1 baris (*single-row*, `white-space: nowrap`, `flex-shrink: 0`)**.
- Pada layar `≥ 1024px`, item menu yang meluber otomatis dipindahkan ke dropdown **`Lainnya ▾`** (*Priority+ Overflow*), dengan item `mst_menus.is_pinned = TRUE` selalu diprioritaskan di baris utama.
- Validasi panjang label `HEADER` di `/admin/menus`: maksimal **24 karakter**.
- Pada layar `< 1024px`, beralih ke **Hamburger + Slide-Over Drawer**.

### 4. Keamanan `/admin` & Anti-Tampering Paid Voting
- Seluruh rute `/admin/*` dan `/api/admin/*` wajib terproteksi autentikasi & pengecekan role RBAC.
- Angka `mst_contestants.total_votes` **hanya boleh bertambah melalui webhook Payment Gateway terverifikasi** secara idempoten (`SELECT ... FOR UPDATE`). Tidak boleh ada endpoint edit manual jumlah suara.
- Seluruh mutasi penting di `/admin` wajib menulis rekam jejak *append-only* ke `log_audit_trails`.

### 5. Gunakan Project Skills (`.agents/skills/`)
Sebelum mengerjakan fitur pada domain spesifik, baca skill yang relevan di folder `.agents/skills/`:
- `.agents/skills/editorial-cms-frontend/SKILL.md` — UI Mantine v9, 2-Shell, 16 Structured Blocks, Anti-Wrap Navbar.
- `.agents/skills/editorial-cms-backend/SKILL.md` — Express ESM, PostgreSQL schema, RBAC `/admin`, Audit Log.
- `.agents/skills/paid-voting-engine/SKILL.md` — Checkout Zero-Login 4-Langkah, Midtrans/Xendit Webhook, Idempotency & Rekonsiliasi.
