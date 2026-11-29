import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ShellAPublicPortal } from './layouts/ShellAPublicPortal';
import { ShellBAdminCms } from './layouts/ShellBAdminCms';
import { PublicDynamicPage } from './pages/PublicDynamicPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminCmsPage } from './pages/AdminCmsPage';

const INITIAL_SETTINGS = {
  site_name: 'Majalah MODEL Indonesia',
  tagline: 'Top & Keren · Est. 1986',
  header_cta_label: 'Vote Sekarang',
  header_cta_url: '/vote',
  theme_tokens_json: { sky1: '#0B6FE0', sky2: '#2C8FF0', lime: '#D8F75A' },
};

const INITIAL_MENUS = [
  { id: 'm1', label: 'Beranda', target_url: '/', is_pinned: true, is_visible: true },
  { id: 'm2', label: 'Cover', target_url: '/cover', is_pinned: true, is_visible: true },
  { id: 'm3', label: 'Vote Cover', target_url: '/vote', is_pinned: true, is_visible: true },
  { id: 'm4', label: 'Berita', target_url: '/berita', is_pinned: false, is_visible: true },
  { id: 'm5', label: 'ITM 2027', target_url: '/itm', is_pinned: false, is_visible: true },
  { id: 'm6', label: 'Academy', target_url: '/academy', is_pinned: false, is_visible: true },
  { id: 'm7', label: 'Tentang', target_url: '/tentang', is_pinned: false, is_visible: true },
];

const INITIAL_PAGES = [
  {
    id: 'pg_home',
    title: 'Beranda',
    slug: 'home',
    status: 'PUBLISHED',
    sections: [
      { id: 's1', section_type: 'HERO_MAGAZINE', is_visible: true, config_json: { heading: 'Majalah MODEL — Edisi November 2026', subtitle: 'Sejak 1986 mengangkat talenta muda Indonesia dari halaman majalah menuju panggung Nasional hingga Internasional.' } },
      { id: 's2', section_type: 'COVER_FEATURED', is_visible: true, config_json: { heading: 'Edisi September 2026 — Grand Final' } },
      { id: 's3', section_type: 'NEWS_GRID', is_visible: true, config_json: { heading: 'Kabar Terkini dari Dunia Mode' } },
    ],
  },
  { id: 'pg_cover', title: 'Arsip Cover', slug: 'cover', status: 'PUBLISHED', sections: [{ id: 'c1', section_type: 'COVER_FEATURED', is_visible: true, config_json: { heading: 'Arsip Sampul Majalah MODEL 2026–2027' } }] },
  { id: 'pg_berita', title: 'Portal Berita', slug: 'berita', status: 'PUBLISHED', sections: [{ id: 'b1', section_type: 'NEWS_GRID', is_visible: true, config_json: { heading: 'Portal Berita Multi-Rubrik' } }] },
  { id: 'pg_vote', title: 'Pemilihan Cover & Vote', slug: 'vote', status: 'PUBLISHED', sections: [{ id: 'v1', section_type: 'VOTE_PANEL', is_visible: true, config_json: {} }] },
  { id: 'pg_itm', title: 'Indonesia Top Model 2027', slug: 'itm', status: 'PUBLISHED', sections: [{ id: 'i1', section_type: 'ITM_SHOWCASE', is_visible: true, config_json: { heading: 'Indonesia Top Model 2027 — Golden Ticket' } }] },
  { id: 'pg_academy', title: 'YAPMI Academy', slug: 'academy', status: 'PUBLISHED', sections: [{ id: 'a1', section_type: 'ACADEMY_CLASSES', is_visible: true, config_json: { heading: 'YAPMI Academy — Basic & Advanced Class' } }] },
  { id: 'pg_tentang', title: 'Tentang & Redaksi', slug: 'tentang', status: 'PUBLISHED', sections: [{ id: 't1', section_type: 'RICH_TEXT_EDITORIAL', is_visible: true, config_json: { heading: 'Tentang Majalah MODEL Indonesia & YAPMI', body: 'Yayasan Pembina Model Indonesia (YAPMI) berkarya sejak 1986.' } }] },
];

const INITIAL_CONTESTANTS = [
  { id: 'CB-01', category: 'COVER_BOY', full_name: 'Raka Pratama', city: 'DKI Jakarta', total_votes: 1420 },
  { id: 'CG-01', category: 'COVER_GIRL', full_name: 'Aurelia Kinanti', city: 'Surabaya', total_votes: 1510 },
  { id: 'CK-01', category: 'COVER_KIDS', full_name: 'Andreena Mikhayla', city: 'Jakarta', total_votes: 980 },
];

export default function App() {
  const [adminRole, setAdminRole] = useState(null);
  const [menus, setMenus] = useState(INITIAL_MENUS);
  const [pages, setPages] = useState(INITIAL_PAGES);
  const [contestants, setContestants] = useState(INITIAL_CONTESTANTS);

  const handleVoteCast = (id, qty) => {
    setContestants((prev) => prev.map((c) => (c.id === id ? { ...c, total_votes: c.total_votes + qty } : c)));
  };

  const handleAddMenu = (label) => {
    setMenus((prev) => [...prev, { id: `m_${Date.now()}`, label, target_url: '/tentang', is_pinned: false, is_visible: true }]);
  };

  const handleTogglePin = (id) => {
    setMenus((prev) => prev.map((m) => (m.id === id ? { ...m, is_pinned: !m.is_pinned } : m)));
  };

  const handleCreatePage = (title, slug) => {
    setPages((prev) => [
      ...prev,
      { id: `pg_${Date.now()}`, title, slug, status: 'PUBLISHED', sections: [{ id: `s_${Date.now()}`, section_type: 'RICH_TEXT_EDITORIAL', is_visible: true, config_json: { heading: title, body: `Halaman custom /${slug} dibuat melalui /admin.` } }] },
    ]);
    setMenus((prev) => [...prev, { id: `m_${Date.now()}`, label: title.slice(0, 24), target_url: `/${slug}`, is_pinned: false, is_visible: true }]);
  };

  return (
    <Routes>
      {/* Shell B: /admin Login & Protected CMS */}
      <Route path="/admin/login" element={<AdminLoginPage onLogin={setAdminRole} />} />
      <Route element={<ShellBAdminCms adminRole={adminRole} onLogout={() => setAdminRole(null)} />}>
        <Route
          path="/admin/*"
          element={
            <AdminCmsPage
              adminRole={adminRole}
              menus={menus}
              onAddMenu={handleAddMenu}
              onTogglePin={handleTogglePin}
              pages={pages}
              onCreatePage={handleCreatePage}
            />
          }
        />
      </Route>

      {/* Shell A: Public Multi-Page Portal */}
      <Route element={<ShellAPublicPortal siteSettings={INITIAL_SETTINGS} menus={menus} />}>
        <Route path="/" element={<PublicDynamicPage pages={pages} contestants={contestants} onVoteCast={handleVoteCast} />} />
        <Route path="/:slug" element={<PublicDynamicPage pages={pages} contestants={contestants} onVoteCast={handleVoteCast} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
