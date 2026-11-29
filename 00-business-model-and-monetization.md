# 💼 00 - Pondasi Model Bisnis, Monetisasi & Manajemen Arus Kas

> 📱 Hub Aplikasi: **[MAJALAH MODEL INDONESIA (YAPMI)](index.md)**  
> 💡 Panduan Finansial: Strategi Monetisasi Media & Event (Paid Voting, Iklan/Sponsorship, Academy & Audisi), Arsitektur Settlement Payment Gateway, serta Proteksi Anti-Fraud & Auditability

---

## 💰 1. Pilar Pendapatan Platform (Revenue Streams)

Platform digital **Majalah MODEL Indonesia (YAPMI)** bukan sekadar brosur profil statis, melainkan **mesin monetisasi terpadu** dengan 4 pilar pendapatan langsung bagi Yayasan Pembina Model Indonesia & Redaksi:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                    4 PILAR MONETISASI MAJALAH MODEL INDONESIA (YAPMI)                  │
├────────────────────┬────────────────────┬────────────────────┬─────────────────────────┤
│ 1. PAID VOTING     │ 2. ADS & SPONSOR   │ 3. EVENT & AUDISI  │ 4. YAPMI ACADEMY        │
├────────────────────┼────────────────────┼────────────────────┼─────────────────────────┤
│ • Dukungan finalis │ • Slot Mitra Edisi │ • Pendaftaran ITM  │ • Model Basic Class     │
│   Cover Boy/Girl/  │   (dr. Suci, dll.) │   (Peragawan/ti &  │ • Model Advanced Class  │
│   Kids             │ • Banner CTA Iklan │   Mom & Kids)      │ • Konversi leads via    │
│ • Pembelian paket  │   Majalah & Digital│ • Golden Ticket &  │   WA + kode promo kelas │
│   suara (QRIS/VA)  │ • Advertorial News │   Tiket Grand Final│                         │
└────────────────────┴────────────────────┴────────────────────┴─────────────────────────┘
```

---

## ⚖️ 2. Arsitektur Arus Kas & Settlement Paid Voting

Seluruh transaksi **Paid Voting** (`trx_vote_orders`) diproses secara otomatis dan transparan langsung ke rekening resmi **Yayasan Pembina Model Indonesia** (contoh referensi: BNI KCU Pemuda Rawamangun a.n. Yayasan Pembina Model Indonesia):

```text
   VOTER PUBLIK (Mobile/Desktop)
                │  Pilih Finalis & Paket Vote (1–10.000 vote)
                ▼
   PAYMENT GATEWAY (Midtrans / Xendit)
   [QRIS · GoPay · OVO · DANA · Virtual Account]
                │
                ├──► Webhook Terverifikasi (HMAC Signature + Idempotency Key)
                │         └──► Update trx_vote_orders.status = 'PAID'
                │         └──► Increment mst_contestants.total_votes secara atomik
                │         └──► Kirim Bukti Vote via Email / WhatsApp
                │
                └──► Auto-Settlement (H+1 / H+2) ke Rekening Resmi YAPMI
```

### Aturan Finansial & Transparansi Wajib:
1. **Kebijakan Biaya Admin Payment Gateway (*Convenience Fee*):**
   - Biaya transaksi PG (QRIS ~0.7%, VA Rp 2.500–4.000, E-Wallet ~1.5%–2%) **wajib ditampilkan secara transparan** pada Langkah 2 Checkout (`trx_vote_orders.admin_fee`), dan dapat dikonfigurasi oleh `SUPER_ADMIN` apakah ditanggung *voter* (default) atau dipotong dari margin panitia.
2. **Disclaimer Hukum Voting:**
   - Setiap layar checkout voting wajib menampilkan disclaimer eksplisit (seperti pada referensi): *"Vote bersifat dukungan publik, bukan satu-satunya penentu juara utama"*, serta kebijakan *non-refundable* setelah suara sah masuk ke sistem (kecuali terbukti terjadi *double-charge* teknis yang diverifikasi `EVENT_FINANCE`).
3. **Pemisahan Dana Iklan/Sponsor & Academy:**
   - Transaksi pasang iklan majalah, pembelian produk mitra sponsor (seperti *dr. Suci Skin Care*), dan pendaftaran kelas YAPMI Academy diarahkan ke **Direct WhatsApp Commercial Desk** (`wa.me/...` dengan template pesan terstruktur) agar tim *Advertising Manager* & *Corporate Marketing* dapat menangani negosiasi paket secara personal tanpa menampung dana pihak ketiga (*zero-escrow liability* untuk produk mitra).

---

## 🛡️ 3. Integritas Data, Anti-Fraud & Operasional Periode Puncak

1. **Idempotensi Webhook & Anti-Double Count:**
   - Setiap notifikasi webhook dari Payment Gateway dicocokkan dengan `trx_vote_orders.order_code` dalam transaksi database (`SELECT ... FOR UPDATE`). Jika order sudah berstatus `PAID`, webhook duplikat diabaikan (`200 OK` tanpa menambah suara lagi).
2. **Batas Waktu Pembayaran (15 Menit):**
   - Order yang tidak dibayar dalam 15 menit otomatis berubah menjadi `EXPIRED` agar tidak menumpuk *pending order* di laporan keuangan.
3. **Kesiapan Beban Trafik Puncak (*Grand Final Surge*):**
   - Saat penutupan voting Grand Final, halaman publik (`/`, `/vote`, `/berita`) memanfaatkan *caching* agresif untuk konten CMS statis dan polling/WebSocket ringan (setiap 10–15 detik) untuk pembaruan angka *leaderboard*, sehingga lonjakan ribuan pendukung bersamaan tidak membebani database utama.
4. **Penutupan Otomatis Kampanye (`ends_at`):**
   - Begitu waktu server melewati `mst_vote_campaigns.ends_at`, tombol checkout vote otomatis terkunci (`CLOSED`), sementara order yang terlanjur dibuat sebelum batas waktu tetap dapat diselesaikan dalam jendela 15 menit terakhir sesuai kebijakan panitia.
