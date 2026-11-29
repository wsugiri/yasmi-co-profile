---
name: editorial-cms-backend
description: >-
  Panduan implementasi backend Node.js (ESM) + Express + MySQL (mysql2 via DB_DATA) + AWS Lambda untuk Majalah MODEL Indonesia (YAPMI):
  skema mst_/trx_/log_, RBAC 3-role /admin, validasi menu & reserved slugs, serta immutable audit log.
---

# ⚙️ Editorial CMS Backend Skill (Node.js ESM + Express + Lambda)

Gunakan skill ini setiap kali membuat atau memodifikasi API endpoint, middleware, skema database, atau logika bisnis di `app/backend/`.

## 1. Struktur & Konvensi
- **Runtime:** Node.js ESM (`"type": "module"`), Express (`src/app.js`), dev port `4002`, AWS Lambda entry point (`src/lambda.js` via `serverless-http`).
- **Prefix Tabel Wajib (`00-data-dictionary.md`):**
  - `mst_*` : `mst_users`, `mst_site_settings`, `mst_menus`, `mst_pages`, `mst_page_sections`, `mst_media_assets`, `mst_cover_issues`, `mst_categories`, `mst_events`, `mst_videos`, `mst_academy_classes`, `mst_partners`, `mst_vote_campaigns`, `mst_contestants`, `mst_vote_packages`.
  - `trx_*` : `trx_articles`, `trx_vote_orders`, `trx_vote_payments`, `trx_newsletter_subscribers`.
  - `log_*` : `log_audit_trails`.

## 2. Aturan RBAC & Keamanan Endpoint
- `/api/public/*`: Hanya boleh mengembalikan data `status = 'PUBLISHED'` / `is_visible = true`. Halaman `DRAFT` hanya boleh dibaca dengan `preview_token` JWT valid dari `/admin`.
- `/api/admin/*`: Wajib melalui middleware `requireAdminRoles(...)`:
  - `SUPER_ADMIN`: Full access (menu, tema global, user, PG credentials, semua modul).
  - `EDITOR_REDAKSI`: Manage pages/sections, articles, covers, events, videos, academy, partners, ticker/redaksi. Dilarang mengubah `theme_tokens_json`, struktur menu, user, atau melihat transaksi vote (`403`).
  - `EVENT_FINANCE`: Full access kampanye/finalis/transaksi vote & ekspor CSV; read-only audit log khusus `trx_vote_orders`.

## 3. Validasi Bisnis Kritis
1. **Menu Header Anti-Wrap:** Tolak `PUT /api/admin/menus` (`400`) jika ada item `location = 'HEADER'` dengan `label.length > 24` atau kedalaman nesting > 2 level.
2. **Reserved Slugs:** Tolak pembuatan `mst_pages` dengan slug `admin`, `api`, `login`, `assets`, atau `berita`.
3. **Immutable Audit Log:** Setiap mutasi `/admin` wajib memanggil `appendAuditLog(...)`. Dilarang membuat endpoint `PUT`/`DELETE` pada `log_audit_trails`.
4. **Anti-Lockout Admin:** Dilarang menonaktifkan akun `SUPER_ADMIN` terakhir yang aktif.
