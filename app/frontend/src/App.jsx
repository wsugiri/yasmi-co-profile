import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ShellAPublicPortal } from './layouts/ShellAPublicPortal';
import { ShellBAdminCms } from './layouts/ShellBAdminCms';
import { PublicDynamicPage } from './pages/PublicDynamicPage';
import { PublicArticleDetailPage } from './pages/PublicArticleDetailPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminCmsPage } from './pages/AdminCmsPage';
import { clearAdminSession, getAdminSession } from './auth/adminSession';

const FALLBACK_SETTINGS = {
  site_name: 'Majalah MODEL Indonesia',
  tagline: 'Top & Keren · Est. 1986',
  header_cta_label: 'Vote Sekarang',
  header_cta_url: '/vote',
  theme_tokens_json: { sky0: '#0757C4', sky1: '#0B6FE0', sky2: '#2C8FF0', sky3: '#7CC0FF', lime: '#D8F75A', ink: '#0E0E10' },
  tickers_json: [],
  redaksi_json: [],
  contact_json: {},
  music_json: {
    enabled: true,
    autoplay: true,
    audio_url: '/content/assets/lagu-itm-yapmi.mp3',
    title: 'Lagu Resmi ITM YAPMI',
    ring_label: 'MODEL · INDONESIA · YAPMI · ',
    volume: 0.45,
  },
};

export default function App() {
  const [adminSession, setAdminSession] = useState(() => getAdminSession());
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

  const handleLogout = () => {
    clearAdminSession();
    setAdminSession(null);
  };

  return (
    <Routes>
      {/* Shell B: /admin Login & Protected Editorial Studio CMS */}
      <Route path="/admin/login" element={<AdminLoginPage onLogin={setAdminSession} />} />
      <Route element={<ShellBAdminCms adminSession={adminSession} onLogout={handleLogout} />}>
        <Route
          path="/admin/*"
          element={
            <AdminCmsPage
              adminRole={adminSession?.user?.role}
              portalData={portalData}
              onReloadPublic={loadBootstrap}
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
          path="/berita/:slug"
          element={<PublicArticleDetailPage fallbackArticles={portalData.articles} />}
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
