import { Box, Group, SimpleGrid, Text } from '@mantine/core';
import { IconArrowUpRight, IconBook2, IconSparkles } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { HERO_COVERS } from '../../data/editorialData';

export function HeroMagazineSection({ config, covers = [], stampLabel, onPreviewImage }) {
  const navigate = useNavigate();

  const fanCovers =
    covers.filter((c) => c.is_hero_fan && c.fan_slot).length >= 3
      ? covers
          .filter((c) => c.is_hero_fan && c.fan_slot)
          .map((c) => ({
            id: c.id,
            edition: c.edition_code,
            title: c.title,
            image: c.cover_image_url,
            slot: c.fan_slot,
          }))
      : HERO_COVERS;

  return (
    <section className="ed-canvas ed-hero-bg" style={{ padding: '44px 0 56px' }}>
      <div className="ed-hero-grid-overlay" />

      <div className="ed-wrap" style={{ position: 'relative', zIndex: 2 }}>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing={42} style={{ alignItems: 'center' }}>
          {/* Left: Editorial Copy & CTAs */}
          <Box>
            <Box
              mb={24}
              px={14}
              py={8}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(14, 14, 16, 0.24)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                borderRadius: 10,
                backdropFilter: 'blur(8px)',
              }}
            >
              <span className="live-dot" />
              <Text className="mono-label" c="white" style={{ fontSize: 10.5 }}>
                Edisi Aktif · November 2026 · Voting Cover 2027 Dibuka
              </Text>
            </Box>

            <h1
              style={{
                fontWeight: 500,
                fontSize: 'clamp(38px, 4.7vw, 66px)',
                lineHeight: 1.02,
                letterSpacing: '-0.045em',
                margin: 0,
              }}
            >
              {config?.heading || 'Panggung Talenta & Mode'}
              <span style={{ display: 'block', color: 'rgba(255,255,255,0.68)', marginTop: 4 }}>
                Indonesia Sejak 1986.
              </span>
            </h1>

            <Text
              mt={22}
              mb={30}
              size="md"
              lh={1.6}
              maw={520}
              c="rgba(255,255,255,0.92)"
            >
              {config?.subtitle ||
                'Majalah MODEL Indonesia bersama YAPMI menghadirkan liputan mode, arsip sampul cetak, panggung Indonesia Top Model, dan pemilihan Cover Boy, Girl & Kids tingkat nasional.'}
            </Text>

            <Group gap={12} wrap="wrap">
              <button type="button" className="ed-cta-lime" onClick={() => navigate('/vote')}>
                <IconSparkles size={16} />
                <span>Vote Finalis Cover 2027</span>
                <IconArrowUpRight size={16} />
              </button>

              <button type="button" className="ed-cta-ghost" onClick={() => navigate('/cover')}>
                <IconBook2 size={16} />
                <span>Jelajahi Arsip Edisi</span>
              </button>
            </Group>

            {/* Trust / Quick Stats Strip */}
            <Group gap={28} mt={36} pt={22} style={{ borderTop: '1px solid rgba(255,255,255,0.18)' }}>
              <Box>
                <Text fw={600} fz={24} lh={1} style={{ letterSpacing: '-0.03em' }}>
                  40+ Thn
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.75)" mt={4}>
                  Eksistensi Media &amp; YAPMI
                </Text>
              </Box>
              <Box>
                <Text fw={600} fz={24} lh={1} style={{ letterSpacing: '-0.03em' }}>
                  34 Prov
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.75)" mt={4}>
                  Jejaring Finalis Nasional
                </Text>
              </Box>
              <Box>
                <Text fw={600} fz={24} lh={1} style={{ letterSpacing: '-0.03em', color: 'var(--lime)' }}>
                  Live PG
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.75)" mt={4}>
                  Voting Sah QRIS &amp; VA
                </Text>
              </Box>
            </Group>
          </Box>

          {/* Right: Fanned Magazine Cover Deck + Rotating Issue Stamp */}
          <Box className="fan-stage">
            {fanCovers.map((cov) => (
              <Box
                key={cov.id}
                className={`fan-card fan-card--${cov.slot}`}
                onClick={() =>
                  onPreviewImage({
                    title: `${cov.edition} — ${cov.title}`,
                    image: cov.image,
                    caption: 'Sampul Resmi Majalah MODEL Indonesia (YAPMI)',
                  })
                }
              >
                <div className="mag" style={{ width: '100%', height: '100%' }}>
                  <img
                    src={cov.image}
                    alt={cov.title}
                    style={{ borderRadius: 10 }}
                  />
                </div>
              </Box>
            ))}

            {/* Rotating Editorial Stamp */}
            <Box
              className="stamp-spin"
              style={{
                position: 'absolute',
                right: 14,
                bottom: 10,
                width: 108,
                height: 108,
                borderRadius: '50%',
                background: 'var(--ink)',
                color: 'var(--lime)',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 14px 32px rgba(4, 24, 68, 0.36)',
                zIndex: 8,
                pointerEvents: 'none',
              }}
            >
              <svg viewBox="0 0 100 100" width="96" height="96">
                <defs>
                  <path
                    id="stampCirclePath"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text fill="#D8F75A" fontSize="8.8" fontFamily="JetBrains Mono, monospace" letterSpacing="2.1">
                  <textPath href="#stampCirclePath">
                    {stampLabel || 'MAJALAH MODEL • TOP & KEREN • EST 1986 •'}
                  </textPath>
                </text>
                <circle cx="50" cy="50" r="18" fill="#D8F75A" />
                <text
                  x="50"
                  y="54"
                  textAnchor="middle"
                  fill="#0E0E10"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="Inter Tight, sans-serif"
                >
                  86
                </text>
              </svg>
            </Box>
          </Box>
        </SimpleGrid>
      </div>
    </section>
  );
}
