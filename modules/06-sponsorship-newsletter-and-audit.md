# 📣 Modul 06: Sponsorship, Iklan Mitra, Newsletter & Audit Log

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_partners`, `mst_site_settings`, `trx_newsletter_subscribers`, `mst_users`, `log_audit_trails`)  
> 👥 Aktor Pengguna: `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Manage Mitra), `EVENT_FINANCE` (Read-Only Vote Audit), `PUBLIC_VISITOR` (Subscribe Newsletter)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Menyediakan ruang pengelolaan komersial (*Mitra Edisi / Sponsor* seperti **dr. Suci Skin Care** dan banner *Pasang Iklan via WhatsApp*), mengumpulkan database pembaca setia melalui form *Newsletter*, melacak jumlah kunjungan website secara real-time, serta menjaga tata kelola `/admin` melalui manajemen user dan **Immutable Audit Log**.

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-06-01` | **Mitra Sponsor, Iklan & Newsletter** | `/admin/partners` | `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Sponsor), `EVENT_FINANCE` (Read) | Desktop High-Density |
| `MNU-06-02` | **Manajemen User `/admin`** | `/admin/users` | `SUPER_ADMIN` | Desktop High-Density |
| `MNU-06-03` | **Immutable Audit Log** | `/admin/audit-logs` | `SUPER_ADMIN` (All), `EVENT_FINANCE` (Vote Scope) | Desktop High-Density |

---

## 🔄 3. Alur Kerja Utama (Newsletter Subscription & Admin Audit Trail)

```mermaid
flowchart LR
    A["Pengunjung Isi Email di Blok<br/>CONTACT_NEWSLETTER"] --> B["Validasi Email & Anti-Duplicate<br/>(trx_newsletter_subscribers)"]
    B --> C["Simpan status = ACTIVE<br/>& Tampilkan Konfirmasi Terima Kasih"]
    D["Setiap Aksi Mutasi di /admin"] --> E["Middleware Audit Logger<br/>(before_json + after_json + IP)"]
    E --> F["Append-Only ke log_audit_trails<br/>(Immutable · Tidak Bisa Dihapus)"]
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Konsol Mitra Sponsor, Newsletter & Audit Log (`PAGE-M06-01`)
* **Route URL:** `/admin/partners` & `/admin/audit-logs`
* **Role Akses:** `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Mitra Sponsor), `EVENT_FINANCE` (Audit Vote)
* **Viewport:** Desktop High-Density (`≥ 1280px`)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m06-sponsorship-audit.svg" alt="Wireframe Mitra Sponsor, Newsletter & Audit Log" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Spesifikasi Fitur
1. **Manajemen Mitra Edisi (`mst_partners`):**
   - CRUD nama mitra, headline (*Semua Bisa Glowing*), deskripsi, banner foto (`banner_asset_id`), daftar produk unggulan (`products_json` — langkah, nama produk, kandungan), dan 2 tombol CTA Direct WhatsApp (`cta_buy_wa`, `cta_reseller_wa`).
   - Toggle `is_active` untuk mengganti sponsor tiap edisi bulanan tanpa menghapus arsip sponsor lama.
2. **Manajemen Subscriber Newsletter (`trx_newsletter_subscribers`):**
   - Tabel email terdaftar, tanggal daftar, status (`ACTIVE`/`UNSUBSCRIBED`), pencarian email, dan tombol **`Ekspor CSV`** khusus `SUPER_ADMIN`.
3. **Live Visitor Analytics:** Menampilkan total kunjungan dan kunjungan hari ini yang juga disinkronkan ke widget `ABOUT_STATS` di portal publik.
4. **Manajemen User `/admin` (`mst_users`) & Immutable Audit Log (`log_audit_trails`):**
   - `SUPER_ADMIN` dapat menambah akun staf redaksi/finance, mengubah role, atau menonaktifkan akun (`is_active = FALSE`).
   - Tabel audit log mendukung filter rentang tanggal, aktor (`actor_user_id`), dan jenis aksi (`REORDER_MENUS`, `PUBLISH_ARTICLE`, `EXPORT_VOTE_LEDGER`, `UPDATE_THEME_TOKENS`, `REFUND_VOTE_ORDER`) dengan inspeksi diff JSON.

#### UI States
- **Duplicate Email State (Publik):** Jika pengunjung memasukkan email yang sudah terdaftar di newsletter, sistem tetap menampilkan pesan ramah *"Email Anda sudah terdaftar di daftar langganan kami"* tanpa membocorkan error teknis.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Strict Append-Only Audit Log:** Tabel `log_audit_trails` tidak memiliki endpoint `UPDATE` maupun `DELETE` bagi role mana pun termasuk `SUPER_ADMIN`.
2. **Proteksi Lockout Admin Terakhir:** Sistem melarang `SUPER_ADMIN` menonaktifkan atau menurunkan role akun `SUPER_ADMIN` terakhir yang aktif agar CMS tidak pernah terkunci permanen.

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `SUPER_ADMIN` mencoba menonaktifkan satu-satunya akun `SUPER_ADMIN` aktif di `/admin/users`, **When** tombol simpan ditekan, **Then** sistem menolak dengan pesan *"Minimal harus ada 1 SUPER_ADMIN aktif"*.
- **Given** pengunjung mendaftarkan email baru pada blok `CONTACT_NEWSLETTER`, **When** `SUPER_ADMIN` membuka `/admin/partners` tab Newsletter, **Then** email tersebut muncul dengan status `ACTIVE` dan dapat diekspor ke CSV.
