import { Badge, Box, Group, SimpleGrid, Text } from '@mantine/core';
import { IconArrowUpRight, IconZoomIn } from '@tabler/icons-react';
import { COVER_ARCHIVE } from '../../data/editorialData';

export function CoverEditorialSection({ config, covers = [], onPreviewImage, showArchive = true }) {
  const featured =
    covers.find((c) => c.is_featured) ||
    covers[0] || {
      edition_code: 'NO. 412 · SEP 2026',
      subtitle: 'GRAND FINAL SPECIAL',
      title: 'Generasi Baru Panggung Mode: Dari Audisi Daerah ke Sampul Nasional',
      summary:
        'Edisi spesial ini mengulas perjalanan para pemenang Grand Final 2026, wawancara mendalam bersama perancang busana wastra modern, panduan persiapan Indonesia Top Model 2027, serta tips perawatan kulit remaja bersama mitra resmi edisi.',
      cover_image_url: '/assets/cover-sep-2026.jpg',
      pages_count: 112,
      rubrik_count: 18,
      credits_text: 'Fotografer: Studio Editorial YAPMI · Jakarta',
    };

  const archiveList =
    covers.length > 0
      ? covers.map((c) => ({
          id: c.id,
          month: c.month_label,
          title: c.title,
          image: c.cover_image_url,
        }))
      : COVER_ARCHIVE;

  return (
    <section style={{ padding: '72px 0' }}>
      <div className="ed-wrap">
        <Group justify="space-between" align="flex-end" mb={34} wrap="wrap" gap={16}>
          <Box>
            <span className="eyebrow">SOROTAN SAMPUL &amp; EDISI CETAK</span>
            <h2
              style={{
                fontWeight: 500,
                fontSize: 'clamp(28px, 3.8vw, 46px)',
                lineHeight: 1.06,
                letterSpacing: '-0.04em',
                margin: '10px 0 0',
              }}
            >
              {config?.heading || 'Cover Story'}{' '}
              <span style={{ color: 'var(--display-muted)' }}>Edisi Pilihan.</span>
            </h2>
          </Box>
          <Text size="sm" c="var(--muted)" maw={360}>
            Klik sampul mana saja untuk melihat tampilan penuh dengan detail tata letak editorial.
          </Text>
        </Group>

        {/* Featured Cover 2-Col Split */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing={18}>
          <Box
            style={{ position: 'relative', minHeight: 500, cursor: 'zoom-in' }}
            onClick={() =>
              onPreviewImage({
                title: `${featured.edition_code} — ${featured.title}`,
                image: featured.cover_image_url,
                caption: featured.summary,
              })
            }
          >
            <div className="mag mag--lg" style={{ width: '100%', height: '100%', minHeight: 500 }}>
              <img
                src={featured.cover_image_url}
                alt={featured.title}
                style={{ borderRadius: 22 }}
              />
            </div>
            <Badge
              size="lg"
              radius={8}
              style={{
                position: 'absolute',
                top: 18,
                left: 18,
                zIndex: 5,
                background: 'var(--lime)',
                color: 'var(--ink)',
                fontFamily: 'var(--mono)',
                fontSize: 10,
                letterSpacing: '0.12em',
              }}
            >
              EDISI TERBARU
            </Badge>
          </Box>

          <Box
            style={{
              background: 'var(--soft)',
              borderRadius: 'var(--r-card)',
              padding: '36px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <Box>
              <Group gap={8} mb={16}>
                <Badge radius={6} color="dark" variant="filled">
                  {featured.edition_code}
                </Badge>
                {featured.subtitle && (
                  <Badge radius={6} color="sky" variant="light">
                    {featured.subtitle}
                  </Badge>
                )}
              </Group>

              <h3
                style={{
                  fontSize: 'clamp(26px, 3vw, 38px)',
                  fontWeight: 500,
                  letterSpacing: '-0.04em',
                  lineHeight: 1.08,
                  margin: 0,
                }}
              >
                {featured.title}
              </h3>

              <Text size="sm" c="var(--muted)" mt={16} lh={1.68}>
                {featured.summary}
              </Text>
            </Box>

            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={10}>
              <Box bg="#fff" p={16} style={{ borderRadius: 14 }}>
                <Text fw={600} fz={22} lh={1.1} style={{ letterSpacing: '-0.03em' }}>
                  {featured.pages_count} Hal
                </Text>
                <Text size="xs" c="var(--muted)" mt={4}>
                  Full Color Art Paper
                </Text>
              </Box>
              <Box bg="#fff" p={16} style={{ borderRadius: 14 }}>
                <Text fw={600} fz={22} lh={1.1} style={{ letterSpacing: '-0.03em' }}>
                  {featured.rubrik_count} Rubrik
                </Text>
                <Text size="xs" c="var(--muted)" mt={4}>
                  Mode, Profil &amp; Event
                </Text>
              </Box>
              <Box bg="#fff" p={16} style={{ borderRadius: 14 }}>
                <Text fw={600} fz={22} lh={1.1} style={{ letterSpacing: '-0.03em', color: 'var(--sky1)' }}>
                  QR Live
                </Text>
                <Text size="xs" c="var(--muted)" mt={4}>
                  Terhubung Voting 2027
                </Text>
              </Box>
            </SimpleGrid>

            <Group justify="space-between" align="center" pt={14} style={{ borderTop: '1px solid var(--line)' }}>
              <Text size="xs" c="var(--muted)">
                {featured.credits_text}
              </Text>
              <button
                type="button"
                className="ed-cta-lime"
                onClick={() =>
                  onPreviewImage({
                    title: `${featured.edition_code} — ${featured.title}`,
                    image: featured.cover_image_url,
                    caption: featured.summary,
                  })
                }
              >
                <IconZoomIn size={15} />
                <span>Perbesar Sampul</span>
                <IconArrowUpRight size={15} />
              </button>
            </Group>
          </Box>
        </SimpleGrid>

        {/* 6-Column Cover Archive Strip */}
        {showArchive && (
          <Box mt={44}>
            <Group justify="space-between" align="baseline" mb={16}>
              <Text fw={600} fz={22} style={{ letterSpacing: '-0.03em' }}>
                Arsip Sampul 2026
              </Text>
              <Text className="mono-label" c="var(--muted)" style={{ fontSize: 10 }}>
                {archiveList.length} EDISI TERBIT · KLIK UNTUK PREVIEW
              </Text>
            </Group>

            <SimpleGrid cols={{ base: 2, sm: 3, md: 6 }} spacing={16}>
              {archiveList.map((item) => (
                <Box
                  key={item.id}
                  style={{ cursor: 'zoom-in' }}
                  onClick={() =>
                    onPreviewImage({
                      title: `${item.month} — ${item.title}`,
                      image: item.image,
                      caption: 'Arsip Resmi Majalah MODEL Indonesia',
                    })
                  }
                >
                  <div className="mag mag--sm" style={{ aspectRatio: '4 / 5' }}>
                    <img src={item.image} alt={item.title} style={{ borderRadius: 10 }} />
                  </div>
                  <Text size="xs" fw={600} mt={10} lh={1.25}>
                    {item.month}
                  </Text>
                  <Text size="xs" c="var(--muted)" lineClamp={1}>
                    {item.title}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </div>
    </section>
  );
}
