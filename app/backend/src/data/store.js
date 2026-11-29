/**
 * In-memory store matching apps/yasmi-co-profile/00-data-dictionary.md
 */

export const store = {
  siteSettings: {
    site_name: 'Majalah MODEL Indonesia',
    tagline: 'Top & Keren',
    theme_tokens_json: { sky1: '#0b6fe0', sky2: '#2c8ff0', sky3: '#7cc0ff', lime: '#d8f75a', ink: '#0e0e10' },
    header_cta_label: 'Vote Sekarang',
    header_cta_url: '/vote',
    tickers_json: [
      { text: 'Ikutilah Pemilihan Indonesia Top Model Peragawan Peragawati dan Mom & Kids 2027', is_active: true },
      { text: 'Audisi Cover Boy, Cover Girl, dan Cover Kids 2027 akan dibuka.', is_active: true },
    ],
  },
  menus: [
    { id: 'm1', location: 'HEADER', parent_id: null, label: 'Beranda', link_type: 'INTERNAL_PAGE', target_url: '/', is_pinned: true, sort_order: 1, is_visible: true },
    { id: 'm2', location: 'HEADER', parent_id: null, label: 'Cover', link_type: 'INTERNAL_PAGE', target_url: '/cover', is_pinned: true, sort_order: 2, is_visible: true },
    { id: 'm3', location: 'HEADER', parent_id: null, label: 'Vote Cover', link_type: 'INTERNAL_PAGE', target_url: '/vote', is_pinned: true, sort_order: 3, is_visible: true },
    { id: 'm4', location: 'HEADER', parent_id: null, label: 'Berita', link_type: 'INTERNAL_PAGE', target_url: '/berita', is_pinned: false, sort_order: 4, is_visible: true },
    { id: 'm5', location: 'HEADER', parent_id: null, label: 'ITM 2027', link_type: 'INTERNAL_PAGE', target_url: '/itm', is_pinned: false, sort_order: 5, is_visible: true },
    { id: 'm6', location: 'HEADER', parent_id: null, label: 'Academy', link_type: 'INTERNAL_PAGE', target_url: '/academy', is_pinned: false, sort_order: 6, is_visible: true },
    { id: 'm7', location: 'HEADER', parent_id: null, label: 'Tentang', link_type: 'INTERNAL_PAGE', target_url: '/tentang', is_pinned: false, sort_order: 7, is_visible: true },
  ],
  pages: [
    {
      id: 'pg_home',
      title: 'Beranda',
      slug: 'home',
      is_homepage: true,
      status: 'PUBLISHED',
      sections: [
        { id: 'sec_1', section_type: 'HERO_MAGAZINE', sort_order: 1, is_visible: true, config_json: { heading: 'Majalah MODEL — Edisi November 2026', subtitle: 'Sejak 1986 mengangkat talenta muda Indonesia menuju panggung Nasional hingga Internasional.' } },
        { id: 'sec_2', section_type: 'TICKER_STRIP', sort_order: 2, is_visible: true, config_json: {} },
        { id: 'sec_3', section_type: 'COVER_FEATURED', sort_order: 3, is_visible: true, config_json: {} },
        { id: 'sec_4', section_type: 'NEWS_GRID', sort_order: 4, is_visible: true, config_json: { limit: 6 } },
      ],
    },
    { id: 'pg_cover', title: 'Arsip Cover', slug: 'cover', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_c1', section_type: 'COVER_FEATURED', sort_order: 1, is_visible: true, config_json: {} }] },
    { id: 'pg_berita', title: 'Portal Berita', slug: 'berita', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_b1', section_type: 'NEWS_GRID', sort_order: 1, is_visible: true, config_json: { limit: 12 } }] },
    { id: 'pg_vote', title: 'Pemilihan Cover & Vote', slug: 'vote', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_v1', section_type: 'VOTE_PANEL', sort_order: 1, is_visible: true, config_json: {} }] },
    { id: 'pg_itm', title: 'Indonesia Top Model 2027', slug: 'itm', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_i1', section_type: 'ITM_SHOWCASE', sort_order: 1, is_visible: true, config_json: {} }] },
    { id: 'pg_academy', title: 'YAPMI Academy', slug: 'academy', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_a1', section_type: 'ACADEMY_CLASSES', sort_order: 1, is_visible: true, config_json: {} }] },
    { id: 'pg_tentang', title: 'Tentang & Redaksi', slug: 'tentang', is_homepage: false, status: 'PUBLISHED', sections: [{ id: 'sec_t1', section_type: 'RICH_TEXT_EDITORIAL', sort_order: 1, is_visible: true, config_json: { heading: 'Tentang Majalah MODEL Indonesia & YAPMI', body: 'Yayasan Pembina Model Indonesia (YAPMI) berkarya sejak 1986.' } }] },
  ],
  articles: [
    { id: 'art_1', title: 'Guratan Batu Bara Kalimantan Timur Menjelma Motif Batik Koleksi Ratie', slug: 'koleksi-ratie-batu-bara', category: 'Fashion', status: 'PUBLISHED', published_at: '2026-11-25' },
    { id: 'art_2', title: 'Agnez Mo Cetak Sejarah di Madame Tussauds Hollywood', slug: 'agnez-mo-madame-tussauds', category: 'Artis Penyanyi', status: 'PUBLISHED', published_at: '2026-11-24' },
  ],
  contestants: [
    { id: 'CB-01', category: 'COVER_BOY', full_name: 'Raka Pratama', city: 'DKI Jakarta', total_votes: 1420 },
    { id: 'CB-02', category: 'COVER_BOY', full_name: 'Dimas Mahendra', city: 'Bandung', total_votes: 1185 },
    { id: 'CG-01', category: 'COVER_GIRL', full_name: 'Aurelia Kinanti', city: 'Surabaya', total_votes: 1510 },
    { id: 'CK-01', category: 'COVER_KIDS', full_name: 'Andreena Mikhayla', city: 'Jakarta', total_votes: 980 },
  ],
  voteOrders: [],
  newsletterSubscribers: [],
  auditLogs: [
    { id: 'aud_1', actor_user_id: 'system', action_name: 'SEED_INIT', target_entity: 'mst_pages', created_at: new Date().toISOString() },
  ],
};

export function appendAuditLog(actorUserId, actionName, targetEntity, targetId = null) {
  store.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    actor_user_id: actorUserId,
    action_name: actionName,
    target_entity: targetEntity,
    target_id: targetId,
    created_at: new Date().toISOString(),
  });
}
