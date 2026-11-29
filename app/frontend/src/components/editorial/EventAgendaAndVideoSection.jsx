import { Badge, Box, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconArrowUpRight, IconCalendarEvent, IconMapPin, IconPlayerPlay } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export function EventAgendaSection({ config, events = [] }) {
  const navigate = useNavigate();

  return (
    <section style={{ padding: '72px 0 40px' }}>
      <div className="ed-wrap">
        <Group justify="space-between" align="flex-end" mb={28} wrap="wrap" gap={16}>
          <Box>
            <span className="eyebrow">KALENDER RESMI YAPMI 2026–2027</span>
            <h2
              style={{
                fontWeight: 500,
                fontSize: 'clamp(28px, 3.8vw, 46px)',
                lineHeight: 1.06,
                letterSpacing: '-0.04em',
                margin: '10px 0 0',
              }}
            >
              {config?.heading || 'Agenda Liputan'}{' '}
              <span style={{ color: 'var(--display-muted)' }}>&amp; Roadshow Audisi.</span>
            </h2>
          </Box>
          <Group gap={6} c="var(--muted)">
            <IconCalendarEvent size={16} color="var(--sky1)" />
            <Text size="xs" fw={500}>
              Jadwal tersinkronisasi langsung dari database YAPMI
            </Text>
          </Group>
        </Group>

        <Stack gap={12}>
          {events.map((ev) => (
            <Box
              key={ev.id}
              onClick={() => ev.cta_url && navigate(ev.cta_url)}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(110px, 140px) 1fr auto',
                gap: 20,
                alignItems: 'center',
                padding: '22px 26px',
                borderRadius: 'var(--r-card)',
                background: 'var(--soft)',
                cursor: ev.cta_url ? 'pointer' : 'default',
                transition: 'background 0.22s ease, transform 0.22s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--lime)';
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--soft)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Box>
                <Text fz={34} fw={500} lh={1} style={{ letterSpacing: '-0.04em' }}>
                  {ev.date_day}
                </Text>
                <Text className="mono-label" c="var(--muted)" mt={5} style={{ fontSize: 10 }}>
                  {ev.date_month_year}
                </Text>
              </Box>

              <Box>
                <Group gap={8} mb={6}>
                  {ev.badge_label && (
                    <Badge radius={6} color="dark" variant="filled" size="xs">
                      {ev.badge_label}
                    </Badge>
                  )}
                </Group>
                <Text fw={600} fz={{ base: 16, sm: 19 }} lh={1.25} style={{ letterSpacing: '-0.02em' }}>
                  {ev.title}
                </Text>
                <Group gap={6} mt={5} c="rgba(14,14,16,0.7)">
                  <IconMapPin size={14} />
                  <Text size="xs">{ev.location}</Text>
                </Group>
              </Box>

              <Box
                w={40}
                h={40}
                style={{
                  borderRadius: '50%',
                  background: 'var(--ink)',
                  color: 'var(--lime)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <IconArrowUpRight size={18} />
              </Box>
            </Box>
          ))}
        </Stack>
      </div>
    </section>
  );
}

export function VideoGallerySection({ config, videos = [] }) {
  return (
    <section style={{ padding: '72px 0 40px' }}>
      <div className="ed-wrap">
        <Group justify="space-between" align="flex-end" mb={28} wrap="wrap" gap={16}>
          <Box>
            <span className="eyebrow">MSTYLE TV · DOKUMENTASI VISUAL</span>
            <h2
              style={{
                fontWeight: 500,
                fontSize: 'clamp(28px, 3.8vw, 46px)',
                lineHeight: 1.06,
                letterSpacing: '-0.04em',
                margin: '10px 0 0',
              }}
            >
              {config?.heading || 'Galeri Video'}{' '}
              <span style={{ color: 'var(--display-muted)' }}>&amp; Runway Highlights.</span>
            </h2>
          </Box>
          <a
            href="https://www.youtube.com/@MStyleTV"
            target="_blank"
            rel="noreferrer"
            className="ed-cta-lime"
            style={{ textDecoration: 'none' }}
          >
            <span>Kanal MStyle TV</span>
            <IconArrowUpRight size={15} />
          </a>
        </Group>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing={16}>
          {videos.map((v) => (
            <Box
              key={v.id}
              component="a"
              href={v.video_url}
              target="_blank"
              rel="noreferrer"
              className="ed-card-hover ed-img-zoom"
              style={{
                background: 'var(--ink)',
                color: '#fff',
                borderRadius: 'var(--r-card)',
                overflow: 'hidden',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box style={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', background: '#000' }}>
                <img
                  src={v.thumbnail_url}
                  alt={v.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.88 }}
                />
                <Badge
                  radius={6}
                  style={{
                    position: 'absolute',
                    top: 14,
                    left: 14,
                    background: v.tag_color || 'var(--sky1)',
                    color: '#fff',
                    fontFamily: 'var(--mono)',
                    fontSize: 10,
                  }}
                >
                  {v.category_tag}
                </Badge>
                <Box
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(14,14,16,0.22)',
                  }}
                >
                  <Box
                    w={54}
                    h={54}
                    style={{
                      borderRadius: '50%',
                      background: 'var(--lime)',
                      color: 'var(--ink)',
                      display: 'grid',
                      placeItems: 'center',
                      boxShadow: '0 12px 28px rgba(0,0,0,0.4)',
                    }}
                  >
                    <IconPlayerPlay size={22} fill="currentColor" />
                  </Box>
                </Box>
                <Box
                  px={8}
                  py={3}
                  style={{
                    position: 'absolute',
                    right: 12,
                    bottom: 12,
                    borderRadius: 6,
                    background: 'rgba(14,14,16,0.78)',
                    fontFamily: 'var(--mono)',
                    fontSize: 10,
                  }}
                >
                  {v.duration_label}
                </Box>
              </Box>
              <Box p={20}>
                <Text fw={600} fz={17} lh={1.25} style={{ letterSpacing: '-0.02em' }}>
                  {v.title}
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.7)" mt={8} lh={1.55}>
                  {v.subtitle}
                </Text>
              </Box>
            </Box>
          ))}
        </SimpleGrid>
      </div>
    </section>
  );
}
