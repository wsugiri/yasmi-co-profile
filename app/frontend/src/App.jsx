import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ShellAPublicPortal } from './layouts/ShellAPublicPortal';
import { ShellBAdminCms } from './layouts/ShellBAdminCms';
import { PublicDynamicPage } from './pages/PublicDynamicPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminCmsPage } from './pages/AdminCmsPage';

const FALLBACK_SETTINGS = {
  site_name: 'Majalah MODEL Indonesia',
  tagline: 'Top & Keren · Est. 1986',
  header_cta_label: 'Vote Sekarang',
  header_cta_url: '/vote',
  theme_tokens_json: { sky0: '#0757C4', sky1: '#0B6FE0', sky2: '#2C8FF0', sky3: '#7CC0FF', lime: '#D8F75A', ink: '#0E0E10' },
  tickers_json: [],
  redaksi_json: [],
  contact_json: {},
};

export default function App() {
  const [adminRole, setAdminRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [portalData, setPortalData] = useState({
    siteSettings: FALLBACK_SETTINGS,
    menus: [],
    pages: [],
    covers: [],
    categories: [],
    articles: [],
    voting: { campaign: null, contestants: [], packages: [] },
    events: [],
    videos: [],
    academyClasses: [],
    partners: [],
  });

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Bootstrap API unavailable');
      const json = await res.json();
      if (json?.data) {
        setPortalData(json.data);
      }
    } catch (err) {
      console.error('Failed to load MySQL bootstrap:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const refreshLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/public/voting/leaderboard');
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        setPortalData((prev) => ({
          ...prev,
          voting: { ...prev.voting, contestants: json.data },
        }));
      }
    } catch (err) {
      console.error('Failed to refresh leaderboard:', err);
    }
  }, []);

  const handleAddMenu = (label) => {
    setPortalData((prev) => ({
      ...prev,
      menus: [...prev.menus, { id: `m_${Date.now()}`, label, target_url: '/tentang', is_pinned: false, is_visible: true }],
    }));
  };

  const handleTogglePin = (id) => {
    setPortalData((prev) => ({
      ...prev,
      menus: prev.menus.map((m) => (m.id === id ? { ...m, is_pinned: !m.is_pinned } : m)),
    }));
  };

  const handleCreatePage = (title, slug) => {
    setPortalData((prev) => ({
      ...prev,
      pages: [
        ...prev.pages,
        {
          id: `pg_${Date.now()}`,
          title,
          slug,
          status: 'PUBLISHED',
          sections: [
            {
              id: `s_${Date.now()}`,
              section_type: 'RICH_TEXT_EDITORIAL',
              is_visible: true,
              config_json: { heading: title, body: `Halaman custom /${slug} dibuat melalui /admin.` },
            },
          ],
        },
      ],
      menus: [...prev.menus, { id: `m_${Date.now()}`, label: title.slice(0, 24), target_url: `/${slug}`, is_pinned: false, is_visible: true }],
    }));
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
              menus={portalData.menus}
              onAddMenu={handleAddMenu}
              onTogglePin={handleTogglePin}
              pages={portalData.pages}
              onCreatePage={handleCreatePage}
            />
          }
        />
      </Route>

      {/* Shell A: Public Multi-Page Portal (100% MySQL-driven) */}
      <Route element={<ShellAPublicPortal siteSettings={portalData.siteSettings} menus={portalData.menus} />}>
        <Route
          path="/"
          element={
            <PublicDynamicPage
              portalData={portalData}
              loading={loading}
              onRefreshLeaderboard={refreshLeaderboard}
            />
          }
        />
        <Route
          path="/:slug"
          element={
            <PublicDynamicPage
              portalData={portalData}
              loading={loading}
              onRefreshLeaderboard={refreshLeaderboard}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
