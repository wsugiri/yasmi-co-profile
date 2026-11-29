# 📖 MAJALAH MODEL INDONESIA (YAPMI): Platform Company Profile Editorial, Multi-Page CMS & Paid Voting Hub

> 📱 **[Kembali ke Katalog Aplikasi (CATALOG.md)](../../CATALOG.md)**  
> **Domain Industri**: Digital Media Publishing, Fashion & Talent Event Management, Modular CMS  
> **Target Platform**: Public Multi-Page Web Portal (Desktop & Mobile Responsive) + Desktop-First Backoffice CMS (`/admin`)  
> **Arsitektur Sistem**: Single-Organization Modular CMS (*Yayasan Pembina Model Indonesia / Majalah MODEL Indonesia — Est. 1986*)  
> **Referensi Visual & Konten**: [references/magazines/index.html](references/magazines/index.html)  
> **Status Spesifikasi**: 6 / 6 Modul Selesai (100%)

<p align="center">
  <img src="assets/logo.jpg" alt="Majalah MODEL Indonesia Logo" width="120" style="border-radius: 18px;" />
</p>

![Majalah MODEL Indonesia Hero Banner](assets/hero-banner.jpg)

> 🎮 **[All-in-One Interactive Prototype — Portal Publik & /admin CMS (mockup-app.html)](mockup-app.html)**

---

## 🧭 1. Dokumen Pondasi Sistem (Core System Architecture)

Sebelum merancang atau mengimplementasikan modul fitur, seluruh tim dan AI Coding Agent **wajib** mengacu pada 4 dokumen pondasi berikut sebagai *Single Source of Truth*:

- 👥 **[00 - Aktor, Konteks Ergonomi & Matriks RBAC](00-actors-and-rbac.md)** — *Definisi 5 aktor sistem (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`, `VOTER`, `PUBLIC_VISITOR`), ergonomi perangkat Desktop CMS vs Mobile Reader/Voter, isolasi akses `/admin`, dan matriks RBAC per modul.*
- 🗄️ **[00 - Kamus Data Terpusat & State Machine](00-data-dictionary.md)** — *Skema entitas `mst_*`, `trx_*`, dan `log_*` untuk Global Theme/Brand, Menu Dinamis, Halaman & Structured Section Blocks, Arsip Cover, Artikel Berita, Voting Berbayar & Payment Gateway, Event ITM/Academy/Video, serta State Machine transaksi vote & publikasi halaman.*
- 🧭 **[00 - Peta Navigasi & Arsitektur Menu Global](00-navigation-and-layout.md)** — *Peta Multi-Page Website Publik (yang menu & halamannya 100% dikendalikan CMS) serta arsitektur Sidebar Desktop Backoffice `/admin` yang terfilter sesuai peran.*
- 💼 **[00 - Pondasi Model Bisnis, Monetisasi & Arus Kas](00-business-model-and-monetization.md)** — *Strategi monetisasi Majalah MODEL Indonesia & YAPMI (Paid Voting Finalis, Sponsorship/Iklan Digital, Pendaftaran Event ITM & YAPMI Academy), pemisahan arus kas Payment Gateway, anti-fraud voting, dan aturan settlement.*

---

## 📦 2. Peta Modul Aplikasi (Module Specifications)

Seluruh konten yang sebelumnya statis di dalam 1 file HTML dipecah menjadi **6 Modul Terstruktur** yang seluruhnya dapat dikelola melalui `/admin`:

- [x] 🎨 **[Modul 01: Site Appearance, Brand Identity & Dynamic Menu Manager](modules/01-site-appearance-and-menu-manager.md)** — *Pengaturan global warna tema (`--sky1`, `--lime`, `--ink`), logo header/footer, stempel redaksi, Susunan Redaksi, kontak WA/rekening, running text ticker multi-baris, serta drag-and-drop Menu Builder anti-wrap (Header Dropdown, Priority+ `Lainnya ▾`, CTA Header, Footer).*
- [x] 🧩 **[Modul 02: Dynamic Multi-Page & Structured Section Builder](modules/02-dynamic-page-and-section-builder.md)** — *Pembuatan halaman dinamis bebas (`/:slug`), SEO meta, status `DRAFT`/`PUBLISHED`, serta penyusunan 16 blok editorial siap pakai (Hero Kipas Sampul, Cover Story, Ticker, News Grid, Panel Vote, ITM Countdown, Academy Cards, Mitra Promo, Rich Text, Galeri) agar desain tetap konsisten dan rapi.*
- [x] 📰 **[Modul 03: Editorial CMS — Arsip Cover, Berita & Media Library](modules/03-editorial-cover-news-and-media.md)** — *Manajemen edisi & arsip sampul majalah, artikel berita multi-kategori (18+ rubrik), focal point picker anti-crop wajah, kredit redaksi, pembaca artikel penuh (`/berita/:slug`), dan Media Library terpusat.*
- [x] 🏆 **[Modul 04: Pemilihan Cover & Paid Voting Engine (QRIS / VA / E-Wallet)](modules/04-cover-contest-and-paid-voting.md)** — *Manajemen periode pemilihan & finalis (Cover Boy, Cover Girl, Cover Kids), paket harga vote, checkout Payment Gateway (Midtrans/Xendit) idempoten via webhook, leaderboard real-time, bukti vote WA/Email, serta konsol rekonsiliasi keuangan vote.*
- [x] 🎬 **[Modul 05: Event Utama (ITM), Agenda Liputan, Galeri Video & YAPMI Academy](modules/05-events-video-and-academy.md)** — *Konfigurasi event unggulan (ITM 2027, countdown, Golden Ticket, tab kategori & persyaratan, materi promo), agenda acara, galeri video terkelompok (MP4 & YouTube MStyle TV), serta kelas YAPMI Academy (Basic/Advanced) & pendaftaran.*
- [x] 📣 **[Modul 06: Sponsorship, Iklan Mitra, Newsletter & Audit Log](modules/06-sponsorship-newsletter-and-audit.md)** — *Pengelolaan slot mitra edisi (contoh: dr. Suci Skin Care), CTA pasang iklan WhatsApp, daftar pelanggan newsletter, penghitung kunjungan real-time, serta immutable audit log aktivitas `/admin`.*

---

## 🎯 3. Visi Produk & Masalah Utama yang Diselesaikan

Majalah MODEL Indonesia (bersama YAPMI) telah berkarya sejak 1986 sebagai media mode, gaya hidup, dan panggung pencarian talenta nasional (Cover Boy/Girl/Kids & Indonesia Top Model). Selama ini, prototipe website masih berupa **1 file HTML statis panjang** yang memunculkan hambatan operasional:

### Masalah Nyata di Lapangan (The Pain Points)
1. **Ketergantungan Penuh pada Developer untuk Setiap Perubahan Kecil:** Mengganti sampul edisi bulanan, menambah berita baru, mengubah jadwal event ITM, atau mengedit menu navbar mengharuskan edit kode HTML manual dan deploy ulang.
2. **Halaman Tunggal Terlalu Panjang & Kurang Ramah SEO:** Seluruh konten (Hero, Berita, Vote, ITM, Video, Academy, Skincare, Kontak) menumpuk dalam satu halaman, sehingga tiap artikel/event tidak memiliki URL mandiri yang mudah dibagikan di media sosial atau terindeks mesin pencari.
3. **Voting Finalis Belum Terhubung Payment Gateway Produksi:** Mode demo client-side tidak dapat mencatat transaksi secara sah, rawan manipulasi angka di browser, dan menyulitkan tim keuangan mencocokkan total suara masuk dengan mutasi dana.
4. **Risiko Desain Berantakan Jika CMS Terlalu Bebas:** Jika admin diberi editor CSS bebas, tampilan khas Majalah MODEL (gradasi biru langit, aksen lime, lipatan sudut majalah) mudah rusak antar halaman.

### Paradigma Solusi Sistem

```text
┌─────────────────────────────────────────┐         ┌─────────────────────────────────────────┐
│       PROTOTIPE LAMA (1 HTML STATIS)    │         │      MAJALAH MODEL CMS (TERPADU)        │
├─────────────────────────────────────────┤         ├─────────────────────────────────────────┤
│ • 1 file HTML raksasa, edit lewat kode  │         │ • Multi-Page Dinamis (/cover, /berita,  │
│ • Menu & section hardcoded              │   ───►  │   /vote, /itm, /academy, /:custom-slug) │
│ • Risiko desain rusak kalau diedit asal │         │ • Structured Section Builder (rapi)     │
│ • Voting simulasi di browser (rawan)    │         │ • Paid Voting + Webhook PG + Audit Log  │
│ • Tidak ada pemisahan peran tim redaksi │         │ • Login /admin + RBAC 3 Peran Redaksi   │
└─────────────────────────────────────────┘         └─────────────────────────────────────────┘
```

---

## 🛠️ 4. Peta Urutan Implementasi AI (AI Build Roadmap & Dependency Slices)

Implementasi kode **wajib** mengikuti urutan fase berikut agar tidak terjadi konflik ketergantungan:

```mermaid
flowchart TD
    Phase1["Fase 1: Auth /admin, RBAC, Site Settings & Dynamic Menu<br/>(mst_users, mst_site_settings, mst_menus, mst_media_assets)"]
    Phase2["Fase 2: Dynamic Multi-Page & Structured Section Builder<br/>(mst_pages, mst_page_sections, Public Renderer)"]
    Phase3["Fase 3: Editorial Content Engine<br/>(mst_cover_issues, mst_categories, trx_articles, Video & Academy)"]
    Phase4["Fase 4: Paid Voting Engine & Sponsorship Analytics<br/>(mst_contestants, trx_vote_orders, PG Webhook, Leaderboard, Newsletter)"]

    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase2 --> Phase4
```

1. **Fase 1 — Pondasi `/admin`, RBAC & Global Shell:** Autentikasi JWT/Session `/admin/login`, RBAC (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`), manajemen tema/logo/redaksi (`mst_site_settings`), Media Library (`mst_media_assets`), dan Menu Builder (`mst_menus`).
2. **Fase 2 — Dynamic Multi-Page & Structured Section Builder:** Mesin halaman dinamis (`mst_pages`, `mst_page_sections`) dengan katalog blok komponen editorial + renderer halaman publik SSR/CSR yang cepat dan SEO-friendly.
3. **Fase 3 — Editorial CMS (Cover, Berita, Event, Video, Academy):** CRUD Arsip Sampul, Artikel multi-kategori + halaman baca `/berita/:slug`, manajemen Event ITM & Agenda, Galeri Video, dan Kelas YAPMI Academy.
4. **Fase 4 — Paid Voting Engine & Monetisasi:** Manajemen Finalis & Paket Vote, integrasi Payment Gateway (QRIS/VA/E-Wallet) dengan verifikasi webhook idempoten, kalkulasi leaderboard real-time, notifikasi bukti vote, serta modul Sponsor & Newsletter.
