# 🏆 Modul 04: Pemilihan Cover & Paid Voting Engine (QRIS / VA / E-Wallet)

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](../index.md)**  
> 🗄️ Sumber Skema: **[00-data-dictionary.md](../00-data-dictionary.md)** (`mst_vote_campaigns`, `mst_contestants`, `mst_vote_packages`, `trx_vote_orders`, `trx_vote_payments`, `log_audit_trails`)  
> 👥 Aktor Pengguna: `VOTER` (Guest Checkout), `EVENT_FINANCE` (Full), `SUPER_ADMIN` (Full), `EDITOR_REDAKSI` (Kelola Poster Finalis)

---

## 🎯 1. Tujuan Modul & Masalah yang Diselesaikan

Mengubah simulasi voting client-side pada prototipe HTML menjadi **Paid Voting Engine Produksi** yang aman, transparan, dan terintegrasi langsung dengan Payment Gateway (Midtrans/Xendit). Pendukung dapat membeli suara untuk finalis **Cover Boy, Cover Girl, dan Cover Kids** dalam < 45 detik tanpa perlu registrasi akun, sementara tim keuangan (`EVENT_FINANCE`) mendapatkan laporan rekonsiliasi otomatis yang anti-manipulasi.

---

## 🗺️ 2. Peta Menu & Sitemap Modul

| ID Menu | Nama Menu | Route URL | Role yang Diizinkan | Viewport Utama |
| :--- | :--- | :--- | :--- | :--- |
| `MNU-04-01` | **Halaman Voting Publik & Leaderboard** | `/vote` | `VOTER`, `PUBLIC_VISITOR` | Mobile-First Checkout & Desktop Grid |
| `MNU-04-02` | **Manajemen Kampanye, Paket & Finalis** | `/admin/voting/campaigns` | `SUPER_ADMIN`, `EVENT_FINANCE`, `EDITOR_REDAKSI` *(Finalis)* | Desktop High-Density |
| `MNU-04-03` | **Konsol Transaksi & Rekonsiliasi Vote** | `/admin/voting/orders` | `SUPER_ADMIN`, `EVENT_FINANCE` | Desktop High-Density |

---

## 🔄 3. Alur Kerja Utama (Zero-Login Checkout & Idempotent PG Webhook)

```mermaid
sequenceDiagram
    autonumber
    actor Voter as Pendukung (Mobile/Web)
    participant Web as Portal /vote
    participant API as Voting Backend API
    participant PG as Payment Gateway (Midtrans/Xendit)
    participant DB as PostgreSQL (Row Lock)

    Voter->>Web: Pilih Finalis, Paket Vote (mis. 25 Vote), isi Nama/WA/Email
    Web->>API: POST /api/public/vote-orders
    API->>DB: Insert trx_vote_orders (status = PENDING_PAYMENT, expires_at = +15m)
    API->>PG: Create QRIS / VA / E-Wallet Charge
    PG-->>Web: Tampilkan QRIS / Nomor VA + Timer 15:00
    Voter->>PG: Bayar via M-Banking / E-Wallet
    PG->>API: POST /api/webhooks/payment (HMAC Signature)
    API->>DB: BEGIN TX + SELECT order FOR UPDATE (Idempotency Check)
    API->>DB: Update status = PAID & Increment mst_contestants.total_votes += vote_qty
    API-->>Voter: Kirim Bukti Vote (Receipt) via Email & WhatsApp
```

---

## 📄 4. Bedah Detail Halaman (Page Contracts)

### Halaman 1: Portal Pemilihan Cover & Modal Checkout 4-Langkah (`PAGE-M04-01`)
* **Route URL:** `/vote` (juga dapat disematkan di halaman mana saja via blok `VOTE_PANEL`)
* **Role Akses:** Publik (`VOTER`, `PUBLIC_VISITOR` — Zero-Login)
* **Viewport:** Mobile-First Checkout (`≥ 48x48px` target ketuk) & Desktop 2-Kolom (Grid Finalis + Sticky Leaderboard)

#### Wireframe Visual Vektor SVG
<p align="center">
  <img src="../assets/wireframe-m04-paid-voting.svg" alt="Wireframe Pemilihan Cover & Paid Voting Engine" style="max-width: 960px; width: 100%; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);" />
</p>

#### Komponen UI & Spesifikasi Fitur
1. **Tab Kategori (`mst_contestants.category`):** `COVER_BOY`, `COVER_GIRL`, `COVER_KIDS`.
2. **Kartu Poster Finalis:** Rasio `4:5`, badge peringkat real-time (`#1`, `#2`, dst.), nomor peserta (`CB-01`), nama, asal kota, progress bar proporsi suara, jumlah vote, dan tombol CTA **`Vote Sekarang →`**.
3. **Sidebar Live Leaderboard:** Menampilkan total suara sah keseluruhan dan rincian per kategori (`Cover Boy`, `Cover Girl`, `Cover Kids`), diperbarui otomatis setiap 15 detik.
4. **Modal Checkout 4-Langkah:**
   - *Langkah 1:* Pilih paket cepat (`mst_vote_packages`) atau jumlah custom (`1`–`10000`), isi Nama, No. WhatsApp, Email, tampilkan subtotal otomatis.
   - *Langkah 2:* Pilih metode pembayaran (`QRIS`, `EWALLET_GOPAY`, `EWALLET_OVO`, `EWALLET_DANA`, `VA_BNI`, `VA_BCA`, `VA_MANDIRI`) dengan rincian `admin_fee` transparan.
   - *Langkah 3:* Tampilkan QRIS / nomor VA + tombol salin + timer mundur 15 menit + polling status otomatis.
   - *Langkah 4:* Layar sukses + nomor resi `VOTE-YYYYMM-XXXXXX` + ringkasan bukti vote.
5. **Konsol Rekonsiliasi `/admin/voting/orders` (`EVENT_FINANCE`):** Filter status (`PENDING_PAYMENT`, `PAID`, `EXPIRED`, `REFUNDED`), pencarian `order_code`/WA, total gross & net settlement, serta tombol ekspor CSV/Excel.

#### UI States
- **Campaign Closed State:** Ketika `NOW() > mst_vote_campaigns.ends_at`, tombol `Vote Sekarang` berubah menjadi disabled *"Periode Voting Ditutup"* sambil tetap menampilkan hasil akhir leaderboard.
- **Expired Order State:** Jika timer 15:00 habis sebelum bayar, modal menampilkan status `EXPIRED` dengan tombol *"Buat Order Baru"*.

---

## ⚠️ 5. Aturan Bisnis Keras & Edge Cases
1. **Rumus Total Bayar:** `total_amount = (vote_qty * mst_vote_campaigns.price_per_vote) + admin_fee`.
2. **Strict Idempotency:** Webhook Payment Gateway yang masuk lebih dari satu kali untuk `order_code` yang sudah `PAID` wajib diabaikan tanpa melakukan penambahan `total_votes` kedua kalinya.
3. **Anti-Tampering Suara:** Tidak ada endpoint untuk mengedit `mst_contestants.total_votes` secara manual. Koreksi hanya boleh melalui aksi `REFUNDED` yang tervalidasi oleh `SUPER_ADMIN`/`EVENT_FINANCE` dan tercatat di `log_audit_trails`.

---

## ✅ 6. Kriteria Penerimaan (Acceptance Criteria)
- **Given** `VOTER` membuat order 25 vote (`Rp 5.000/vote`) untuk finalis `CB-01` via `QRIS`, **When** webhook PG valid diterima dua kali berturut-turut (simulasi duplikasi jaringan), **Then** `trx_vote_orders.status` menjadi `PAID` dan `mst_contestants.total_votes` bertambah tepat **25** (bukan 50).
- **Given** `EDITOR_REDAKSI` mengakses `/admin/voting/orders`, **When** halaman dimuat, **Then** sistem menolak dengan `403 Forbidden` (hanya `SUPER_ADMIN` dan `EVENT_FINANCE` yang berhak melihat data transaksi keuangan vote).
