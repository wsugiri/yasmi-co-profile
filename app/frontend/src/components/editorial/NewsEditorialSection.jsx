import { useEffect, useState } from 'react';
import { Badge, Box, Button, Group, Modal, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconArrowUpRight, IconClock } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';

export function NewsEditorialSection({ config, articles = [], categories = [] }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCat = searchParams.get('cat');
  const [selectedCat, setSelectedCat] = useState(urlCat || 'Semua');
  const [activeArticle, setActiveArticle] = useState(null);

  useEffect(() => {
    setSelectedCat(urlCat || 'Semua');
  }, [urlCat]);

  const handleSelectCat = (cat) => {
    setSelectedCat(cat);
    if (cat === 'Semua') {
      searchParams.delete('cat');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ cat }, { replace: true });
    }
  };

  const catOptions = ['Semua', ...categories.map((c) => c.name)];

  const filtered =
    selectedCat === 'Semua'
      ? articles
      : articles.filter((a) => a.category === selectedCat);

  const heroArticle = filtered[0];
  const sideArticles = filtered.slice(1, 5);

  return (
    <section style={{ padding: '72px 0' }}>
      <div className="ed-wrap">
        <Group justify="space-between" align="flex-end" mb={32} wrap="wrap" gap={18}>
          <Box>
            <span className="eyebrow">PORTAL BERITA MULTI-RUBRIK</span>
            <h2
              style={{
                fontWeight: 500,
                fontSize: 'clamp(28px, 3.8vw, 46px)',
                lineHeight: 1.06,
                letterSpacing: '-0.04em',
                margin: '10px 0 0',
              }}
            >
              {config?.heading || 'Kabar Terkini'}{' '}
              <span style={{ color: 'var(--display-muted)' }}>dari Dunia Mode.</span>
            </h2>
          </Box>

          <Group gap={8} wrap="wrap">
            {catOptions.map((cat) => {
              const active = selectedCat === cat;
              return (
                <Button
                  key={cat}
                  size="xs"
                  radius={10}
                  variant={active ? 'filled' : 'default'}
                  color="dark"
                  style={{
                    background: active ? 'var(--ink)' : '#fff',
                    color: active ? '#fff' : 'var(--ink)',
                    borderColor: active ? 'var(--ink)' : 'var(--line)',
                    fontWeight: active ? 600 : 500,
                    height: 36,
                    paddingInline: 14,
                  }}
                  onClick={() => handleSelectCat(cat)}
                >
                  {cat}
                </Button>
              );
            })}
          </Group>
        </Group>

        {/* News Top: Hero Overlay + Compact Thumbnail List */}
        {heroArticle && (
          <Box
            mb={20}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: 16,
            }}
          >
            <Box
              className="ed-card-hover ed-img-zoom"
              onClick={() => setActiveArticle(heroArticle)}
              style={{
                position: 'relative',
                minHeight: 430,
                borderRadius: 'var(--r-card)',
                overflow: 'hidden',
                cursor: 'pointer',
                background: '#111',
              }}
            >
              <img
                src={heroArticle.image}
                alt={heroArticle.title}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <Box
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(14,14,16,0.08) 28%, rgba(14,14,16,0.86) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 28,
                  color: '#fff',
                }}
              >
                <Group gap={8} mb={10}>
                  <Badge radius={6} style={{ background: 'var(--lime)', color: 'var(--ink)' }}>
                    {heroArticle.category}
                  </Badge>
                  <Text size="xs" c="rgba(255,255,255,0.8)">
                    {heroArticle.date} · {heroArticle.readTime}
                  </Text>
                </Group>
                <Text
                  fw={500}
                  fz={{ base: 22, sm: 30 }}
                  lh={1.12}
                  style={{ letterSpacing: '-0.03em' }}
                >
                  {heroArticle.title}
                </Text>
                <Text size="sm" c="rgba(255,255,255,0.84)" mt={10} lineClamp={2}>
                  {heroArticle.excerpt}
                </Text>
              </Box>
            </Box>

            <Box
              style={{
                background: 'var(--soft)',
                borderRadius: 'var(--r-card)',
                padding: '10px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              {sideArticles.map((art, idx) => (
                <Box
                  key={art.id}
                  onClick={() => setActiveArticle(art)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '88px 1fr',
                    gap: 14,
                    padding: '15px 0',
                    borderBottom: idx === sideArticles.length - 1 ? 'none' : '1px solid var(--line)',
                    cursor: 'pointer',
                    alignItems: 'center',
                  }}
                >
                  <Box style={{ width: 88, height: 70, borderRadius: 10, overflow: 'hidden', background: '#ddd' }}>
                    <img
                      src={art.image}
                      alt={art.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                    />
                  </Box>
                  <Box>
                    <Text className="mono-label" c="var(--sky1)" style={{ fontSize: 9.5 }}>
                      {art.category} · {art.date}
                    </Text>
                    <Text fw={500} size="sm" lh={1.32} mt={3} lineClamp={2}>
                      {art.title}
                    </Text>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* 3-Column Editorial Article Grid */}
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing={16}>
          {filtered.map((art) => (
            <Box
              key={art.id}
              className="ed-card-hover ed-img-zoom"
              onClick={() => setActiveArticle(art)}
              style={{
                background: 'var(--soft)',
                borderRadius: 'var(--r-card)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
              }}
            >
              <Box style={{ height: 224, position: 'relative', overflow: 'hidden' }}>
                <img
                  src={art.image}
                  alt={art.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                />
                <Badge
                  radius={6}
                  style={{
                    position: 'absolute',
                    top: 14,
                    left: 14,
                    background: 'var(--lime)',
                    color: 'var(--ink)',
                    fontFamily: 'var(--mono)',
                    fontSize: 10,
                  }}
                >
                  {art.category}
                </Badge>
              </Box>
              <Box p={20} style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <Text fw={500} fz={19} lh={1.22} style={{ letterSpacing: '-0.025em' }}>
                  {art.title}
                </Text>
                <Text size="sm" c="var(--muted)" lh={1.55} lineClamp={3}>
                  {art.excerpt}
                </Text>
                <Group
                  justify="space-between"
                  align="center"
                  mt="auto"
                  pt={12}
                  style={{ borderTop: '1px solid var(--line)' }}
                >
                  <Group gap={6} c="var(--muted)">
                    <IconClock size={13} />
                    <Text size="xs">{art.date} · {art.readTime}</Text>
                  </Group>
                  <Box
                    w={32}
                    h={32}
                    style={{
                      borderRadius: '50%',
                      background: 'var(--ink)',
                      color: 'var(--lime)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <IconArrowUpRight size={15} />
                  </Box>
                </Group>
              </Box>
            </Box>
          ))}
        </SimpleGrid>

        {/* Full Article Reader Modal */}
        <Modal
          opened={Boolean(activeArticle)}
          onClose={() => setActiveArticle(null)}
          size="lg"
          centered
          padding={0}
          withCloseButton
        >
          {activeArticle && (
            <Box>
              <Box style={{ height: 300, position: 'relative', overflow: 'hidden' }}>
                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                />
              </Box>
              <Stack p={{ base: 20, sm: 30 }} gap={14}>
                <Group gap={8}>
                  <Badge radius={6} style={{ background: 'var(--lime)', color: 'var(--ink)' }}>
                    {activeArticle.category}
                  </Badge>
                  <Text size="xs" c="dimmed">
                    {activeArticle.date} · {activeArticle.author} · {activeArticle.readTime}
                  </Text>
                </Group>
                <Text fw={500} fz={{ base: 22, sm: 30 }} lh={1.15} style={{ letterSpacing: '-0.03em' }}>
                  {activeArticle.title}
                </Text>
                <Text size="md" lh={1.75} style={{ whiteSpace: 'pre-line', color: '#333' }}>
                  {activeArticle.body}
                </Text>

                {activeArticle.credits && Object.keys(activeArticle.credits).length > 0 && (
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={10} mt={8}>
                    {Object.entries(activeArticle.credits).map(([k, v]) => (
                      <Box key={k} bg="var(--soft)" p={12} style={{ borderRadius: 10 }}>
                        <Text className="mono-label" c="dimmed" style={{ fontSize: 9.5 }}>
                          {k}
                        </Text>
                        <Text size="sm" fw={500} mt={2}>{v}</Text>
                      </Box>
                    ))}
                  </SimpleGrid>
                )}
              </Stack>
            </Box>
          )}
        </Modal>
      </div>
    </section>
  );
}
