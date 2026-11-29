import { useEffect, useState } from 'react';
import { Anchor, Badge, Box, Breadcrumbs, Button, Group, SimpleGrid, Skeleton, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconArrowUpRight, IconClock, IconShare, IconUser } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { LightboxModal } from '../components/editorial/LightboxModal';

export function PublicArticleDetailPage({ fallbackArticles = [] }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/public/articles/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        if (json?.data) {
          setArticle(json.data);
          document.title = `${json.data.title} — Majalah MODEL Indonesia`;
        } else {
          const local = fallbackArticles.find((a) => a.slug === slug);
          if (local) {
            setArticle({
              ...local,
              related: fallbackArticles.filter((a) => a.slug !== slug).slice(0, 3),
            });
          } else {
            setArticle(null);
          }
        }
      })
      .catch(() => {
        if (!active) return;
        const local = fallbackArticles.find((a) => a.slug === slug);
        setArticle(local ? { ...local, related: fallbackArticles.filter((a) => a.slug !== slug).slice(0, 3) } : null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, fallbackArticles]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notifications.show({
        title: 'Tautan Disalin',
        message: 'URL artikel berhasil disalin ke clipboard.',
        color: 'teal',
      });
    } catch {
      notifications.show({ title: 'Tautan Artikel', message: window.location.href, color: 'blue' });
    }
  };

  if (loading) {
    return (
      <div className="ed-wrap" style={{ padding: '44px 24px 80px', maxWidth: 920 }}>
        <Stack gap={20}>
          <Skeleton height={24} width={240} radius={8} />
          <Skeleton height={56} radius={12} />
          <Skeleton height={420} radius={22} />
          <Skeleton height={180} radius={16} />
        </Stack>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="ed-wrap" style={{ padding: '72px 24px', maxWidth: 760 }}>
        <Box p={36} bg="var(--soft)" style={{ borderRadius: 22 }}>
          <Text fw={600} fz={24}>Artikel tidak ditemukan</Text>
          <Text size="sm" c="dimmed" mt={8} mb={20}>
            Artikel mungkin telah dipindahkan atau diarsipkan oleh tim redaksi.
          </Text>
          <Button color="dark" radius={12} leftSection={<IconArrowLeft size={15} />} onClick={() => navigate('/berita')}>
            Kembali ke Portal Berita
          </Button>
        </Box>
      </div>
    );
  }

  return (
    <article style={{ padding: '36px 0 40px' }}>
      <div className="ed-wrap" style={{ maxWidth: 920 }}>
        {/* Breadcrumb & Back */}
        <Group justify="space-between" align="center" mb={22} wrap="wrap" gap={12}>
          <Breadcrumbs separator="/">
            <Anchor size="xs" c="dimmed" onClick={() => navigate('/')}>Beranda</Anchor>
            <Anchor size="xs" c="dimmed" onClick={() => navigate('/berita')}>Berita</Anchor>
            <Anchor size="xs" c="var(--sky1)" fw={600} onClick={() => navigate(`/berita?cat=${encodeURIComponent(article.category)}`)}>
              {article.category}
            </Anchor>
          </Breadcrumbs>

          <Button
            size="xs"
            variant="subtle"
            color="dark"
            leftSection={<IconArrowLeft size={14} />}
            onClick={() => navigate('/berita')}
          >
            Semua Berita
          </Button>
        </Group>

        {/* Article Header */}
        <Group gap={10} mb={14} wrap="wrap">
          <Badge radius={6} size="md" style={{ background: 'var(--lime)', color: 'var(--ink)', fontFamily: 'var(--mono)' }}>
            {article.category}
          </Badge>
          <Group gap={6} c="var(--muted)">
            <IconClock size={14} />
            <Text size="xs">{article.date} · {article.readTime}</Text>
          </Group>
          <Group gap={6} c="var(--muted)">
            <IconUser size={14} />
            <Text size="xs">{article.author}</Text>
          </Group>
        </Group>

        <h1
          style={{
            fontWeight: 500,
            fontSize: 'clamp(30px, 4.4vw, 52px)',
            lineHeight: 1.08,
            letterSpacing: '-0.04em',
            margin: '0 0 18px',
          }}
        >
          {article.title}
        </h1>

        <Text size="lg" c="var(--muted)" lh={1.6} mb={26}>
          {article.excerpt}
        </Text>

        {/* Featured Editorial Photo */}
        <Box
          mb={32}
          style={{
            borderRadius: 24,
            overflow: 'hidden',
            background: '#111',
            cursor: 'zoom-in',
            boxShadow: '0 22px 48px rgba(14, 14, 16, 0.12)',
          }}
          onClick={() =>
            setLightboxItem({
              title: article.title,
              image: article.image,
              caption: `${article.category} · ${article.author} (${article.date})`,
            })
          }
        >
          <img
            src={article.image}
            alt={article.title}
            style={{ width: '100%', maxHeight: 520, objectFit: 'cover', objectPosition: 'top', display: 'block' }}
          />
        </Box>

        {/* Article Body */}
        <Box style={{ fontSize: 17, lineHeight: 1.85, color: '#222', whiteSpace: 'pre-line' }}>
          {article.body}
        </Box>

        {/* Editorial Credits & Share Bar */}
        {article.credits && Object.keys(article.credits).length > 0 && (
          <Box mt={36} p={22} bg="var(--soft)" style={{ borderRadius: 18 }}>
            <Text className="mono-label" c="var(--sky1)" mb={12} style={{ fontSize: 10 }}>
              KREDIT REDAKSI
            </Text>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={12}>
              {Object.entries(article.credits).map(([k, v]) => (
                <Box key={k} bg="#fff" p={14} style={{ borderRadius: 12 }}>
                  <Text className="mono-label" c="dimmed" style={{ fontSize: 9.5 }}>{k}</Text>
                  <Text size="sm" fw={600} mt={3}>{v}</Text>
                </Box>
              ))}
            </SimpleGrid>
          </Box>
        )}

        <Group justify="space-between" align="center" mt={28} pt={20} style={{ borderTop: '1px solid var(--line)' }}>
          <Button
            variant="light"
            color="dark"
            radius={12}
            leftSection={<IconArrowLeft size={15} />}
            onClick={() => navigate('/berita')}
          >
            Kembali ke Portal Berita
          </Button>
          <Button
            radius={12}
            style={{ background: 'var(--ink)', color: 'var(--lime)' }}
            leftSection={<IconShare size={15} />}
            onClick={handleShare}
          >
            Salin Tautan Artikel
          </Button>
        </Group>

        {/* Related Articles */}
        {article.related && article.related.length > 0 && (
          <Box mt={56}>
            <Text className="mono-label" c="dimmed" mb={6} style={{ fontSize: 10 }}>
              BACA JUGA
            </Text>
            <Text fw={600} fz={26} mb={20} style={{ letterSpacing: '-0.03em' }}>
              Berita &amp; Liputan Terkait
            </Text>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={16}>
              {article.related.map((rel) => (
                <Box
                  key={rel.id}
                  className="ed-card-hover ed-img-zoom"
                  onClick={() => {
                    navigate(`/berita/${rel.slug}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    background: 'var(--soft)',
                    borderRadius: 18,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box style={{ height: 164, overflow: 'hidden' }}>
                    <img
                      src={rel.image}
                      alt={rel.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                    />
                  </Box>
                  <Box p={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <Text className="mono-label" c="var(--sky1)" style={{ fontSize: 9.5 }}>
                      {rel.category} · {rel.date}
                    </Text>
                    <Text fw={600} size="sm" lh={1.32} lineClamp={2}>
                      {rel.title}
                    </Text>
                    <Group justify="flex-end" mt="auto" pt={6}>
                      <IconArrowUpRight size={15} />
                    </Group>
                  </Box>
                </Box>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </div>

      <LightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </article>
  );
}
