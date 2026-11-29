---
name: editorial-cms-frontend
description: >-
  Panduan implementasi frontend React + Vite + Mantine UI v9 untuk Majalah MODEL Indonesia (YAPMI):
  Design System Editorial Magazine (berbasis dan ditingkatkan dari references/index.html), 2-Shell
  (Portal Publik Multi-Page & /admin CMS), Single-Row Anti-Wrap Navbar (Priority+ Overflow),
  dan 16 Structured Editorial Blocks.
---

# 🎨 Editorial CMS Frontend Skill (React + Vite + Mantine UI v9)

Gunakan skill ini setiap kali membuat atau memodifikasi halaman, komponen, layout, atau tema di `app/frontend/`.
Desain visual **mengadopsi DNA editorial `references/index.html`** lalu **meningkatkannya** dengan arsitektur token bersih (tanpa tumpukan `!important`), aksesibilitas WCAG AA, interaksi mikro halus, dan konsistensi komponen Mantine UI v9.

---

## 1. Stack & Konvensi UI
- **Framework:** React (`.jsx`, tanpa TypeScript) + Vite (`port 5002`, proxy `/api` → `http://localhost:4002`).
- **UI Library:** Mantine UI v9 (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`, `@tabler/icons-react`) — **jangan campur Tailwind CSS**.
- **Styling Layer:**
  1. `app/frontend/src/theme/editorialMagazineTheme.js` — Mantine `createTheme` (palette kustom `sky`, `lime`, `ink`, font, default radius, component defaults).
  2. `app/frontend/src/theme/editorial.css` — CSS Custom Properties (`:root`), efek editorial khas majalah (`.mag` page-fold, fan-spread cover, glass navbar, marquee, subtle grid background), dan utilitas animasi dengan `@media (prefers-reduced-motion: reduce)`.
  3. **Zero `!important` Debt:** Hindari override berantai ala patch; setiap varian tombol/tab/kartu didefinisikan eksplisit melalui props Mantine atau class BEM/modular yang bersih.

---

## 2. Design System & Tokens (Editorial Magazine)

### A. Palet Warna
| Token | Nilai | Penggunaan |
|---|---|---|
| `--sky-0` / `--sky-1` / `--sky-2` / `--sky-3` | `#0757C4` / `#0B6FE0` / `#2C8FF0` / `#7CC0FF` | Gradien Hero, Cover Contest Band, Footer, aksen link & progress bar |
| `--lime` / `--lime-hover` | `#D8F75A` / `#C6EA3C` | CTA utama, tab aktif, live pulse dot, badge Rank #1, highlight bento |
| `--ink` / `--ink-soft` | `#0E0E10` / `#1B1C1F` | Teks utama, permukaan gelap (Leaderboard, Newsletter, Cinema Video, tombol dark) |
| `--paper` / `--soft` / `--line` | `#FFFFFF` / `#F1F1F2` / `#E6E6E8` | Kanvas halaman, permukaan kartu editorial, garis pemisah halus |
| `--muted` | `#6B6F76` *(AA-safe di atas putih/soft)* | Meta teks, caption, secondary headline span (`#9A9DA3` hanya untuk display besar) |
| **Sub-Brand Accents** | Emerald `#1FC99A` (Academy Basic), Crimson `#D90012` (Academy Advance), Royal Gold `#E2B23A` / `#B8901F` (ITM Golden Ticket) | Tag kelas, prestige card, dan pembeda kategori tanpa merusak harmoni utama |

### B. Tipografi Editorial
- **UI & Display:** `Inter Tight` (weights `400`, `500`, `600`, `700`).
  - Hero `h1`: `clamp(38px, 4.6vw, 66px)`, `line-height: 1.02`, `letter-spacing: -0.045em`, `font-weight: 500`.
  - Section `h2`: `clamp(30px, 4vw, 48px)`, `line-height: 1.06`, `letter-spacing: -0.04em`, `font-weight: 500`.
  - **Dual-Tone Editorial Heading:** Bagian penekanan kedua dalam `h1`/`h2`/`statement` memakai warna muted (`rgba(255,255,255,0.68)` di atas biru, `#8A8F98` di atas putih) untuk kedalaman visual khas majalah cetak.
- **Mono / Metadata:** `JetBrains Mono` (`400`, `500`), `text-transform: uppercase`, `letter-spacing: 0.12em–0.16em`, `font-size: 11px–12px` untuk eyebrow (`• EDISI TERBARU`), badge kategori, nomor urut finalis, dan label countdown.

### C. Radius, Framing & Ritme Spasial
- **Framed Canvas Sections:** Hero, Cover Contest Band, dan Footer memakai `margin: 10px` (desktop) dan `border-radius: 26px` sehingga terasa seperti sampul & sisipan majalah yang rapi.
- **Card Radius:** `22px` untuk kartu section utama, `14px–16px` untuk kartu dalam/tile/modal panel, `10px–12px` untuk tombol & tab, `6px–8px` untuk badge editorial.
- **Max Container Width:** `1200px` (`padding-inline: 24px` desktop, `16px` mobile).
- **Section Spacing:** `96px–110px` vertikal desktop (`64px` mobile) dengan ritme kontras: *Sky Canvas → White Editorial → Soft Bento → Blue Band → Ink Accent*.

---

## 3. Signature Visual Craft (Dipertahankan & Ditingkatkan dari `references/index.html`)

1. **Hero Editorial Canvas (`HERO_MAGAZINE`):**
   - Latar gradien biru (`155deg, #0757C4 0%, #0B6FE0 42%, #3A9AF2 100%`) + overlay radial lime halus (`rgba(216,247,90,0.22)`) + garis grid vertikal tipis (`rgba(255,255,255,0.06)` setiap `120px`).
   - Layout 2-kolom (`1.1fr 0.9fr`): Kiri = Live Issue Pill (dot lime berdenyut), H1 dual-tone, subcopy, CTA Lime + Outline Glass; Kanan = **Fanned Magazine Cover Deck** (3–5 sampul membentuk kipas, menyebar halus saat hover dengan `cubic-bezier(0.2, 0.8, 0.2, 1)`) + **Rotating Issue Stamp** melingkar.
2. **Magazine Page-Fold Corner (`.mag`):**
   - Efek lipatan sudut kanan-atas realistis (`mask-image: linear-gradient(225deg, ...)` + pseudo-element `::after` gradien kertas metalik & `drop-shadow`) untuk sampul edisi, arsip cover, dan poster finalis voting.
   - Ukuran `--fold` adaptif: `110px` (Featured Cover), `62px` (Hero Deck), `44px` (Archive & Poster), lebih kecil di mobile (`34px–44px`).
3. **Bento & Editorial Layouts:**
   - **About Stats (`ABOUT_STATS`):** 3 kolom asimetris (`1.05fr 1fr 1fr`): Kartu foto biru penuh dengan inset white stat card, kartu soft-gray dengan avatar stack, dan kolom bertumpuk (kartu Acid Lime + kartu Deep Ink).
   - **News Editorial (`NEWS_GRID`):** Filter pills bersih + *News Top* (`1.3fr 1fr`: 1 artikel headline overlay gradien gelap + daftar 4 berita ringkas dengan thumbnail) diikuti grid 3 kolom artikel + Modal pembaca artikel lengkap.
   - **Cover Contest Band (`COVER_CONTEST_BAND`):** Band biru framed dengan 3 kartu kategori (*Cover Boy*, *Cover Girl* terangkat `-16px` aksen lime/foto, *Cover Kids* dark), countdown penutupan, dan **Alumni Marquee** dengan edge-fade mask.
   - **Paid Voting Panel (`VOTE_PANEL`):** Panel putih di dalam band atau halaman khusus (`/voting`), dilengkapi 4-step strip ringkas, countdown bar dark (`vexp`), tab kategori, grid poster finalis 4:5 (`.mag` fold + progress bar suara + CTA vote), **Sticky Dark Leaderboard** di kanan, dan **Modal Checkout 4-Langkah Zero-Login** (Pilih Paket → Data Voter → QRIS/VA → Bukti Suara).
   - **ITM & Prestige (`ITM_SHOWCASE`):** Tab sub-program, Golden Ticket prestige card (gradien dark-gold `#1A1405 → #3D2E08 → #B8901F`), bento galeri, dan persyaratan bernomor `01..N` dengan `JetBrains Mono`.
   - **Lightbox & Media:** Semua sampul, poster, dan foto galeri mendukung preview Lightbox bersih (Mantine Modal full-media) dengan caption dan tombol tutup yang aksesibel.

---

## 4. Peningkatan Wajib (*Better Than `references/index.html`*)
- **Single-Row Glass Navbar Anti-Wrap:** Menu tengah berada dalam kapsul kaca (*glass pill* `rgba(255,255,255,0.14)`, `backdrop-filter: blur(12px)`) saat di atas Hero, dan bertransisi halus menjadi *sticky frosted bar* saat scroll / di sub-halaman agar selalu terbaca kontras.
- **Skeleton & Empty States:** Setiap blok berbasis API (`/api/pages/:slug`, `/api/voting/*`, `/api/articles`) wajib menampilkan Mantine `Skeleton` proporsional saat loading dan state kosong yang informatif (tanpa layar putih kosong).
- **Aksesibilitas & Motion Hygiene:**
  - Semua elemen interaktif memiliki `:focus-visible` ring kontras tinggi (`2px solid #0B6FE0`).
  - Kontras teks pada tombol Acid Lime wajib menggunakan Deep Ink (`#0E0E10`), bukan putih.
  - Hormati `@media (prefers-reduced-motion: reduce)` untuk mematikan animasi marquee, stamp spin, dan pulse.
- **Admin CMS Editorial Studio (`/admin`):**
  - Jangan buat `/admin` terlihat generik; gunakan kanvas `Soft Paper (#F4F5F7)`, sidebar `Deep Ink (#0E0E10)` dengan aksen aktif `Acid Lime (#D8F75A)` / `Sky Blue (#0B6FE0)`, kartu KPI bersih, dan Live Preview / drag-reorder section yang rapi.

---

## 5. Arsitektur 2-Shell Wajib
1. **`ShellAPublicPortal` (`/` & `/:slug`):**
   - Header 3-zona tetap: `[Logo Kiri] — [Menu Tengah Flex] — [CTA Kanan + Burger]`.
   - **Anti-Wrap Mutlak:** Seluruh link menggunakan `white-space: nowrap; flex-shrink: 0`. Gunakan `ResizeObserver` untuk memindahkan item berlebih ke dropdown **`Lainnya ▾`** sambil mempertahankan item `is_pinned = true` di baris utama.
   - Layar `< 1024px`: sembunyikan menu tengah, tampilkan `Burger` + Mantine `Drawer`.
2. **`ShellBAdminCms` (`/admin/*`):**
   - Wajib cek sesi login; jika belum login redirect ke `/admin/login`.
   - Filter menu sidebar berdasarkan `ROLES` (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`).

---

## 6. Katalog 16 Structured Section Blocks
Renderer halaman dinamis (`PublicDynamicPage.jsx`) hanya merender komponen dari enum `mst_page_sections.section_type`:
`HERO_MAGAZINE`, `TICKER_STRIP`, `ABOUT_STATS`, `COVER_FEATURED`, `COVER_ARCHIVE`, `NEWS_GRID`, `COVER_CONTEST_BAND`, `VOTE_PANEL`, `ITM_SHOWCASE`, `VIDEO_GALLERY`, `EVENT_AGENDA`, `ACADEMY_CLASSES`, `PARTNER_PROMO`, `CONTACT_NEWSLETTER`, `RICH_TEXT_EDITORIAL`, `PHOTO_GALLERY`.
- Jangan izinkan input raw CSS/JS bebas dari form `/admin` demi menjaga estetika editorial dan mencegah XSS.
