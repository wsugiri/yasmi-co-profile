import { useEffect, useState } from 'react';
import { Badge, Box, Card, Group, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useParams, useSearchParams } from 'react-router-dom';
import { HeroMagazineSection } from '../components/editorial/HeroMagazineSection';
import { TickerAndStatsSection } from '../components/editorial/TickerAndStatsSection';
import { CoverEditorialSection } from '../components/editorial/CoverEditorialSection';
import { NewsEditorialSection } from '../components/editorial/NewsEditorialSection';
import { CoverContestAndVotingSection } from '../components/editorial/CoverContestAndVotingSection';
import { EventAgendaSection, VideoGallerySection } from '../components/editorial/EventAgendaAndVideoSection';
import { ItmAndAcademySection } from '../components/editorial/ItmAndAcademySection';
import { LightboxModal } from '../components/editorial/LightboxModal';

export function PublicDynamicPage({ portalData, loading, onRefreshLeaderboard }) {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get('preview_token');
  const [previewState, setPreviewState] = useState({ page: null, isPreview: false, loading: false });
  const [lightboxItem, setLightboxItem] = useState(null);

  const pages = portalData?.pages || [];
  const activeSlug = slug || 'home';

  useEffect(() => {
    if (!previewToken || !slug) {
      setPreviewState({ page: null, isPreview: false, loading: false });
      return undefined;
    }
    let active = true;
    setPreviewState((prev) => ({ ...prev, loading: true }));
    fetch(`/api/public/pages/${slug}?preview_token=${encodeURIComponent(previewToken)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        setPreviewState({
          page: json?.data || null,
          isPreview: Boolean(json?.is_preview),
          loading: false,
        });
      })
      .catch(() => {
        if (active) setPreviewState({ page: null, isPreview: false, loading: false });
      });
    return () => {
      active = false;
    };
  }, [slug, previewToken]);

  const page = previewState.page || pages.find((p) => p.slug === activeSlug) || (!slug ? pages[0] : null);

  useEffect(() => {
    if (page?.seo_title) {
      document.title = page.seo_title;
    } else if (page?.title) {
      document.title = `${page.title} — Majalah MODEL Indonesia`;
    }
  }, [page]);

  if ((loading || previewState.loading) && !page) {
    return (
      <div className="ed-wrap" style={{ padding: '24px 24px 64px' }}>
        <Stack gap={20}>
          <Skeleton height={440} radius={26} />
          <Skeleton height={180} radius={22} />
          <Skeleton height={320} radius={22} />
        </Stack>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="ed-wrap" style={{ padding: '72px 24px' }}>
        <Card p="xl" radius={22} bg="var(--soft)">
          <Title order={2}>404 — Halaman Tidak Ditemukan</Title>
          <Text c="dimmed" mt="xs">Halaman tidak tersedia atau masih berstatus DRAFT.</Text>
        </Card>
      </div>
    );
  }

  return (
    <Box>
      {previewState.isPreview && (
        <Box
          mx={10}
          mt={10}
          px={20}
          py={10}
          style={{
            background: 'var(--ink)',
            color: 'var(--lime)',
            borderRadius: 14,
            border: '1.5px solid var(--lime)',
          }}
        >
          <Group justify="space-between" wrap="wrap" gap={8}>
            <Text className="mono-label" c="var(--lime)" style={{ fontSize: 11 }}>
              MODE PRATINJAU DRAFT — Halaman "/{page.slug}" belum tayang ke publik
            </Text>
            <Badge color="yellow" size="xs">PREVIEW TOKEN AKTIF</Badge>
          </Group>
        </Box>
      )}
      {(page.sections || [])
        .filter((s) => s.is_visible)
        .map((sec) => {
          switch (sec.section_type) {
            case 'HERO_MAGAZINE':
              return (
                <HeroMagazineSection
                  key={sec.id}
                  config={sec.config_json}
                  covers={portalData.covers}
                  stampLabel={portalData.siteSettings?.stamp_label}
                  onPreviewImage={setLightboxItem}
                />
              );

            case 'TICKER_STRIP':
            case 'ABOUT_STATS':
              return (
                <TickerAndStatsSection
                  key={sec.id}
                  tickers={portalData.siteSettings?.tickers_json || []}
                />
              );

            case 'COVER_FEATURED':
            case 'COVER_ARCHIVE':
              return (
                <CoverEditorialSection
                  key={sec.id}
                  config={sec.config_json}
                  covers={portalData.covers}
                  onPreviewImage={setLightboxItem}
                  showArchive
                />
              );

            case 'NEWS_GRID':
              return (
                <NewsEditorialSection
                  key={sec.id}
                  config={sec.config_json}
                  articles={portalData.articles}
                  categories={portalData.categories}
                />
              );

            case 'COVER_CONTEST_BAND':
            case 'VOTE_PANEL':
              return (
                <CoverContestAndVotingSection
                  key={sec.id}
                  campaign={portalData.voting?.campaign}
                  contestants={portalData.voting?.contestants || []}
                  packages={portalData.voting?.packages || []}
                  onRefreshLeaderboard={onRefreshLeaderboard}
                  onPreviewImage={setLightboxItem}
                />
              );

            case 'EVENT_AGENDA':
              return (
                <EventAgendaSection
                  key={sec.id}
                  config={sec.config_json}
                  events={portalData.events}
                />
              );

            case 'VIDEO_GALLERY':
              return (
                <VideoGallerySection
                  key={sec.id}
                  config={sec.config_json}
                  videos={portalData.videos}
                />
              );

            case 'ITM_SHOWCASE':
              return (
                <ItmAndAcademySection
                  key={sec.id}
                  mode={sec.config_json?.mode || 'ITM'}
                  academyClasses={portalData.academyClasses}
                  partners={portalData.partners}
                  contact={portalData.siteSettings?.contact_json}
                  onPreviewImage={setLightboxItem}
                />
              );

            case 'ACADEMY_CLASSES':
              return (
                <ItmAndAcademySection
                  key={sec.id}
                  mode="ACADEMY"
                  academyClasses={portalData.academyClasses}
                  partners={portalData.partners}
                  contact={portalData.siteSettings?.contact_json}
                  onPreviewImage={setLightboxItem}
                />
              );

            case 'PARTNER_PROMO':
            case 'CONTACT_NEWSLETTER':
              return (
                <ItmAndAcademySection
                  key={sec.id}
                  mode="ALL"
                  academyClasses={portalData.academyClasses}
                  partners={portalData.partners}
                  contact={portalData.siteSettings?.contact_json}
                  onPreviewImage={setLightboxItem}
                />
              );

            default:
              return (
                <section key={sec.id} style={{ padding: '72px 0 40px' }}>
                  <div className="ed-wrap">
                    <Card
                      p={{ base: 24, sm: 40 }}
                      radius={22}
                      style={{ background: 'var(--soft)', border: '1px solid var(--line)' }}
                    >
                      <Stack gap={12}>
                        <Badge
                          radius={6}
                          style={{ background: 'var(--lime)', color: 'var(--ink)', width: 'fit-content' }}
                        >
                          {sec.section_type}
                        </Badge>
                        <Title order={2} style={{ letterSpacing: '-0.03em', fontWeight: 500 }}>
                          {sec.config_json?.heading || page.title}
                        </Title>
                        <Text size="md" c="var(--muted)" lh={1.7} maw={760}>
                          {sec.config_json?.body ||
                            'Halaman editorial dinamis Majalah MODEL Indonesia (YAPMI) yang dikelola melalui /admin CMS.'}
                        </Text>
                      </Stack>
                    </Card>
                  </div>
                </section>
              );
          }
        })}

      <LightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </Box>
  );
}
