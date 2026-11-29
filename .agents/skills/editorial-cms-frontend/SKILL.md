---
name: editorial-cms-frontend
description: >-
  Panduan implementasi frontend React + Vite + Mantine UI v9 untuk Majalah MODEL Indonesia (YAPMI):
  2-Shell (Portal Publik Multi-Page & /admin CMS), Single-Row Anti-Wrap Navbar (Priority+ Overflow),
  16 Structured Editorial Blocks, dan tema Editorial Magazine.
---

# 🎨 Editorial CMS Frontend Skill (React + Vite + Mantine UI v9)

Gunakan skill ini setiap kali membuat atau memodifikasi halaman, komponen, layout, atau tema di `app/frontend/`.

## 1. Stack & Konvensi UI
- **Framework:** React (`.jsx`, tanpa TypeScript) + Vite (`port 5002`, proxy `/api` → `http://localhost:4002`).
- **UI Library:** Mantine UI v9 (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`) — **jangan campur Tailwind CSS**.
- **Design Tokens (`editorialMagazineTheme.js`):**
  - Primary Sky Blue: `#0B6FE0` (`--sky1`), `#2C8FF0` (`--sky2`), `#7CC0FF` (`--sky3`)
  - Accent Acid Lime: `#D8F75A` (`--lime`)
  - Deep Ink: `#0E0E10` (`--ink`)
  - Font: `Inter Tight` (UI/Heading) + `JetBrains Mono` (badge/eyebrow/angka kode).

## 2. Arsitektur 2-Shell Wajib
1. **`ShellAPublicPortal` (`/` & `/:slug`):**
   - Header 3-zona tetap: `[Logo Kiri] — [Menu Tengah Flex] — [CTA Kanan + Burger]`.
   - **Anti-Wrap Mutlak:** Seluruh link menggunakan `white-space: nowrap; flex-shrink: 0`. Gunakan `ResizeObserver` untuk memindahkan item berlebih ke dropdown **`Lainnya ▾`** sambil mempertahankan item `is_pinned = true` di baris utama.
   - Layar `< 1024px`: sembunyikan menu tengah, tampilkan `Burger` + Mantine `Drawer`.
2. **`ShellBAdminCms` (`/admin/*`):**
   - Wajib cek sesi login; jika belum login redirect ke `/admin/login`.
   - Filter menu sidebar berdasarkan `ROLES` (`SUPER_ADMIN`, `EDITOR_REDAKSI`, `EVENT_FINANCE`).

## 3. Katalog 16 Structured Section Blocks
Renderer halaman dinamis (`PublicDynamicPage.jsx`) hanya merender komponen dari enum `mst_page_sections.section_type`:
`HERO_MAGAZINE`, `TICKER_STRIP`, `ABOUT_STATS`, `COVER_FEATURED`, `COVER_ARCHIVE`, `NEWS_GRID`, `COVER_CONTEST_BAND`, `VOTE_PANEL`, `ITM_SHOWCASE`, `VIDEO_GALLERY`, `EVENT_AGENDA`, `ACADEMY_CLASSES`, `PARTNER_PROMO`, `CONTACT_NEWSLETTER`, `RICH_TEXT_EDITORIAL`, `PHOTO_GALLERY`.
- Jangan izinkan input raw CSS/JS bebas dari form `/admin` demi menjaga estetika editorial dan mencegah XSS.
