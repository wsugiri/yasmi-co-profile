---
name: paid-voting-engine
description: >-
  Panduan khusus implementasi Paid Voting Engine (Pemilihan Cover Boy/Girl/Kids):
  Zero-Login 4-Step Checkout, integrasi Midtrans/Xendit (QRIS/VA/E-Wallet),
  verifikasi webhook HMAC idempoten, anti-tampering suara, dan rekonsiliasi keuangan.
---

# 🏆 Paid Voting Engine Skill

Gunakan skill ini setiap kali mengembangkan atau menguji fitur Pemilihan Cover & Voting Berbayar (Modul 04).

## 1. Alur Checkout & Perhitungan Wajib
- **Guest Checkout (Zero-Login):** Voter cukup mengisi `voter_name`, `voter_whatsapp`, `voter_email`, memilih paket/jumlah (`1`–`10000`), dan memilih metode (`QRIS`, `EWALLET_*`, `VA_*`).
- **Formula Total Bayar:**
  `total_amount = (vote_qty * mst_vote_campaigns.price_per_vote) + admin_fee`
- **Batas Waktu Bayar:** Setiap order baru (`PENDING_PAYMENT`) wajib memiliki `expires_at = NOW() + 15 minutes`. Order lewat waktu otomatis berstatus `EXPIRED`.
- **Disclaimer Wajib:** Tampilkan teks *"Vote bersifat dukungan publik, bukan satu-satunya penentu juara utama"* pada layar checkout.

## 2. Webhook Payment Gateway & Anti-Double Count
1. Verifikasi HMAC signature dari Midtrans/Xendit (`PG_WEBHOOK_SECRET`) sebelum memproses payload.
2. Bungkus pembaruan dalam transaksi database dengan **row-level lock** (`SELECT ... FROM trx_vote_orders WHERE order_code = $1 FOR UPDATE`).
3. **Strict Idempotency:** Jika `order.status === 'PAID'`, segera kembalikan `200 OK` tanpa menambah `mst_contestants.total_votes` lagi.
4. Jika status berubah dari `PENDING_PAYMENT` → `PAID`, lakukan:
   - Update `trx_vote_orders.status = 'PAID'` & `paid_at = NOW()`.
   - Atomic increment `mst_contestants.total_votes = total_votes + order.vote_qty`.
   - Insert `trx_vote_payments` & catat di `log_audit_trails`.
   - Trigger pengiriman bukti vote ke email/WA voter.

## 3. Anti-Tampering & Penutupan Kampanye
- Dilarang menyediakan endpoint edit manual untuk `mst_contestants.total_votes`.
- Koreksi resmi hanya melalui status `REFUNDED` oleh `SUPER_ADMIN` / `EVENT_FINANCE` yang mengurangi suara secara atomik + mencatat alasan di `log_audit_trails`.
- Saat `NOW() > mst_vote_campaigns.ends_at`, tolak pembuatan order baru (`403 CAMPAIGN_CLOSED`).
