import { Avatar, Box, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconArrowUpRight } from '@tabler/icons-react';

export function TickerAndStatsSection({ tickers = [] }) {
  const items =
    tickers.length > 0
      ? tickers.filter((t) => t.is_active !== false).map((t) => t.text)
      : [
          'Ikutilah Pemilihan Indonesia Top Model Peragawan Peragawati dan Mom & Kids 2027',
          'Voting Pemilihan Cover Boy, Cover Girl & Cover Kids 2027 resmi dibuka via QRIS & VA',
          'YAPMI Academy Batch Baru Jakarta — Kelas Basic & Advance Modeling',
        ];

  return (
    <>
      {/* Smooth Ticker Strip */}
      <Box py={18} style={{ borderBottom: '1px solid var(--line)', background: '#fff' }}>
        <div className="marquee-wrap">
          <div className="marquee-track">
            {[...items, ...items].map((txt, idx) => (
              <Group key={`${idx}-${txt.slice(0, 10)}`} gap={12} wrap="nowrap">
                <Box
                  w={8}
                  h={8}
                  style={{
                    borderRadius: '50%',
                    background: idx % 2 === 0 ? 'var(--sky1)' : 'var(--lime)',
                    border: idx % 2 === 1 ? '1.5px solid var(--ink)' : 'none',
                  }}
                />
                <Text fw={500} size="sm" c="var(--ink)" style={{ whiteSpace: 'nowrap' }}>
                  {txt}
                </Text>
              </Group>
            ))}
          </div>
        </div>
      </Box>

      {/* Editorial Statement & Asymmetric Bento Stats */}
      <section style={{ padding: '88px 0 44px' }}>
        <div className="ed-wrap">
          <Box ta="center" mb={48}>
            <span className="eyebrow">TENTANG MAJALAH MODEL &amp; YAPMI</span>
            <h2
              style={{
                fontWeight: 400,
                fontSize: 'clamp(28px, 4vw, 48px)',
                lineHeight: 1.12,
                letterSpacing: '-0.04em',
                maxWidth: 880,
                margin: '16px auto 0',
              }}
            >
              Dari halaman cetak legendaris menuju{' '}
              <span style={{ color: 'var(--display-muted)' }}>
                ekosistem talenta mode, akademi, dan panggung nasional Indonesia.
              </span>
            </h2>
          </Box>

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing={16}>
            {/* Card 1: Full-Bleed Blue Photo Card + Inset White Stat */}
            <Box
              className="ed-card-hover ed-img-zoom"
              style={{
                position: 'relative',
                minHeight: 410,
                borderRadius: 'var(--r-card)',
                background: 'linear-gradient(180deg, #1f86ee, #7cc0ff)',
                overflow: 'hidden',
              }}
            >
              <img
                src="/content/assets/grand-final-2026-pemenang.jpg"
                alt="Pemenang Grand Final YAPMI 2026"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <Box
                style={{
                  position: 'absolute',
                  top: 18,
                  left: 18,
                  background: 'rgba(14,14,16,0.72)',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: 999,
                  backdropFilter: 'blur(6px)',
                }}
              >
                <Text className="mono-label" style={{ fontSize: 10 }}>
                  YAPMI EST. 1986
                </Text>
              </Box>
              <Box
                style={{
                  position: 'absolute',
                  left: 14,
                  right: 14,
                  bottom: 14,
                  background: '#fff',
                  borderRadius: 16,
                  padding: 20,
                }}
              >
                <Text fz={48} fw={500} lh={1} style={{ letterSpacing: '-0.05em' }}>
                  40+
                </Text>
                <Text size="sm" c="var(--muted)" mt={6} lh={1.45}>
                  Tahun membina generasi model, aktor, presenter, dan kreator mode tanah air.
                </Text>
              </Box>
            </Box>

            {/* Card 2: Soft Paper Alumni Card */}
            <Box
              className="ed-card-hover"
              style={{
                background: 'var(--soft)',
                borderRadius: 'var(--r-card)',
                padding: 26,
                minHeight: 410,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Group justify="space-between" align="flex-start">
                <Avatar.Group spacing="sm">
                  <Avatar src="/content/assets/artis-agnez.jpg" radius="xl" size={40} />
                  <Avatar src="/content/assets/aktor-maudy.jpg" radius="xl" size={40} />
                  <Avatar src="/content/assets/aktor-nicholas.jpg" radius="xl" size={40} />
                  <Avatar radius="xl" size={40} color="dark">+12K</Avatar>
                </Avatar.Group>
                <Box
                  w={36}
                  h={36}
                  style={{
                    borderRadius: 10,
                    background: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <IconArrowUpRight size={18} />
                </Box>
              </Group>

              <Box>
                <Text className="mono-label" c="var(--sky1)" mb={8}>
                  Jejaring Alumni Nasional
                </Text>
                <Text fz={52} fw={500} lh={1} style={{ letterSpacing: '-0.05em' }}>
                  12.500+
                </Text>
                <Text size="sm" c="var(--muted)" mt={10} lh={1.55}>
                  Finalis &amp; alumni Cover Boy, Cover Girl, Cover Kids, serta Indonesia Top Model yang aktif di industri hiburan &amp; fashion.
                </Text>
              </Box>
            </Box>

            {/* Card 3: Stacked Acid Lime + Deep Ink */}
            <Stack gap={16}>
              <Box
                className="ed-card-hover"
                style={{
                  background: 'var(--lime)',
                  color: 'var(--ink)',
                  borderRadius: 'var(--r-card)',
                  padding: 26,
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Text className="mono-label" style={{ fontSize: 10 }}>
                  JANGKAUAN AUDISI
                </Text>
                <Box mt={18}>
                  <Text fz={52} fw={500} lh={1} style={{ letterSpacing: '-0.05em' }}>
                    34 Prov
                  </Text>
                  <Text size="sm" mt={8} lh={1.45} c="rgba(14,14,16,0.8)">
                    Audisi daerah resmi dari Sumatera hingga Papua menuju Grand Final Jakarta.
                  </Text>
                </Box>
              </Box>

              <Box
                className="ed-card-hover"
                style={{
                  background: 'var(--ink)',
                  color: '#fff',
                  borderRadius: 'var(--r-card)',
                  padding: 24,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <Box>
                  <Text className="mono-label" c="var(--lime)" style={{ fontSize: 10 }}>
                    DIGITAL + CETAK
                  </Text>
                  <Text size="sm" c="rgba(255,255,255,0.8)" mt={4}>
                    Edisi Bulanan &amp; MStyle TV
                  </Text>
                </Box>
                <Text fz={38} fw={500} lh={1} style={{ letterSpacing: '-0.04em' }}>
                  1986
                </Text>
              </Box>
            </Stack>
          </SimpleGrid>
        </div>
      </section>
    </>
  );
}
