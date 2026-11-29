import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Burger,
  Button,
  Divider,
  Drawer,
  Group,
  Menu,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { IconArrowUpRight, IconChevronDown, IconLock, IconSparkles } from '@tabler/icons-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FloatingMusicPlayer } from '../components/editorial/FloatingMusicPlayer';

/**
 * Shell A: Public Multi-Page Magazine Portal
 * - Strict Single-Row No-Wrap Glass Navbar with 2-Level Dropdowns (Kategori ▾, YAPMI ▾)
 *   and ResizeObserver Priority+ Overflow ("Lainnya ▾")
 * - Framed Sky-Blue Editorial Footer with Susunan Redaksi & Sekretariat YAPMI
 */
export function ShellAPublicPortal({ siteSettings, menus }) {
  const navigate = useNavigate();
  const location = useLocation();
  const centerRef = useRef(null);
  const [maxSlots, setMaxSlots] = useState(7);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const updateSlots = () => {
      const width = centerRef.current?.clientWidth || window.innerWidth - 460;
      setMaxSlots(Math.max(2, Math.floor((width - 118) / 108)));
    };
    updateSlots();
    const ro = new ResizeObserver(updateSlots);
    if (centerRef.current) ro.observe(centerRef.current);
    window.addEventListener('resize', updateSlots);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSlots);
    };
  }, []);

  const { topLevelOrdered, childrenMap } = useMemo(() => {
    const visible = (menus || []).filter((m) => m.is_visible && (!m.location || m.location === 'HEADER'));
    const map = new Map();
    const roots = [];
    for (const item of visible) {
      if (item.parent_id) {
        const arr = map.get(item.parent_id) || [];
        arr.push(item);
        map.set(item.parent_id, arr);
      } else {
        roots.push(item);
      }
    }
    for (const [key, arr] of map.entries()) {
      arr.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      map.set(key, arr);
    }
    roots.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const ordered = [
      ...roots.filter((m) => m.is_pinned),
      ...roots.filter((m) => !m.is_pinned),
    ];
    return { topLevelOrdered: ordered, childrenMap: map };
  }, [menus]);

  const primary = topLevelOrdered.slice(0, maxSlots);
  const overflow = topLevelOrdered.slice(maxSlots);

  const redaksi = siteSettings.redaksi_json || [
    { role: 'Penerbit', members: 'Yayasan Pembina Model Indonesia (YAPMI) · PT Rumah Produksi Yapmi Film' },
    { role: 'Pemimpin Umum / Redaksi', members: 'Iwan Setiawan Masse · Dewan Pembina YAPMI' },
    { role: 'Redaktur Pelaksana & Mode', members: 'Tim Redaksi Majalah MODEL Indonesia' },
    { role: 'Fotografi, Desain & Digital', members: 'Studio Editorial YAPMI & MStyle TV' },
  ];

  const handleGo = (url) => {
    navigate(url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isUrlActive = (targetUrl) => {
    const cleanTarget = String(targetUrl || '').split('?')[0];
    if (cleanTarget === '/') return location.pathname === '/';
    return location.pathname === cleanTarget || location.pathname.startsWith(`${cleanTarget}/`);
  };

  return (
    <Box bg="#FFFFFF" mih="100vh" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Sticky Single-Row Anti-Wrap Glass Navbar */}
      <header className="ed-navbar-shell">
        <nav className="ed-navbar-bar" aria-label="Navigasi Utama">
          {/* Zone 1: Brand Logo */}
          <Group
            gap={10}
            wrap="nowrap"
            style={{ flexShrink: 0, cursor: 'pointer' }}
            onClick={() => handleGo('/')}
          >
            <img
              src="/assets/logo-model.png"
              alt={siteSettings.site_name}
              style={{ height: 34, width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <Box style={{ whiteSpace: 'nowrap', lineHeight: 1.1 }}>
              <Text fw={600} size="sm" c="white" style={{ letterSpacing: '-0.02em' }}>
                {siteSettings.site_name}
              </Text>
              <Text className="mono-label" c="rgba(255,255,255,0.78)" style={{ fontSize: 9 }}>
                {siteSettings.tagline}
              </Text>
            </Box>
          </Group>

          {/* Zone 2: Center Single-Row Glass Pill Nav (Desktop >= 1024px) */}
          <Box ref={centerRef} visibleFrom="md" className="ed-nav-pill">
            {primary.map((item) => {
              const children = childrenMap.get(item.id) || [];
              const hasChildren = children.length > 0;
              const isActive =
                isUrlActive(item.target_url) ||
                children.some((ch) => isUrlActive(ch.target_url));

              if (hasChildren) {
                return (
                  <Menu
                    key={item.id}
                    trigger="hover"
                    openDelay={50}
                    closeDelay={140}
                    shadow="lg"
                    width={230}
                    position="bottom-start"
                    radius={14}
                  >
                    <Menu.Target>
                      <button
                        type="button"
                        className="ed-nav-item"
                        data-active={isActive}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        onClick={() => handleGo(item.target_url)}
                      >
                        <span>{item.label}</span>
                        <IconChevronDown size={13} />
                      </button>
                    </Menu.Target>
                    <Menu.Dropdown p={6}>
                      {children.map((child) => (
                        <Menu.Item
                          key={child.id}
                          fw={500}
                          style={{ borderRadius: 9 }}
                          onClick={() => handleGo(child.target_url)}
                        >
                          {child.label}
                        </Menu.Item>
                      ))}
                    </Menu.Dropdown>
                  </Menu>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  className="ed-nav-item"
                  data-active={isActive}
                  onClick={() => handleGo(item.target_url)}
                >
                  {item.label}
                </button>
              );
            })}

            {overflow.length > 0 && (
              <Menu shadow="lg" width={230} position="bottom-end" radius={14}>
                <Menu.Target>
                  <button
                    type="button"
                    className="ed-nav-item"
                    style={{
                      background: 'rgba(14, 14, 16, 0.34)',
                      color: 'var(--lime)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Lainnya <IconChevronDown size={13} />
                  </button>
                </Menu.Target>
                <Menu.Dropdown p={6}>
                  {overflow.map((item) => {
                    const children = childrenMap.get(item.id) || [];
                    if (children.length > 0) {
                      return (
                        <Box key={item.id} py={4}>
                          <Menu.Label>{item.label}</Menu.Label>
                          {children.map((ch) => (
                            <Menu.Item
                              key={ch.id}
                              fw={500}
                              style={{ borderRadius: 9 }}
                              onClick={() => handleGo(ch.target_url)}
                            >
                              {ch.label}
                            </Menu.Item>
                          ))}
                        </Box>
                      );
                    }
                    return (
                      <Menu.Item
                        key={item.id}
                        fw={500}
                        style={{ borderRadius: 9 }}
                        onClick={() => handleGo(item.target_url)}
                      >
                        {item.label}
                      </Menu.Item>
                    );
                  })}
                </Menu.Dropdown>
              </Menu>
            )}
          </Box>

          {/* Zone 3: Primary Lime CTA + Subtle Admin Entry + Mobile Burger */}
          <Group gap={8} wrap="nowrap" style={{ flexShrink: 0 }}>
            <button
              type="button"
              className="ed-cta-lime"
              onClick={() => handleGo(siteSettings.header_cta_url)}
            >
              <IconSparkles size={15} />
              <span>{siteSettings.header_cta_label}</span>
              <IconArrowUpRight size={15} />
            </button>

            <Button
              visibleFrom="sm"
              size="xs"
              radius={10}
              variant="subtle"
              c="rgba(255,255,255,0.88)"
              leftSection={<IconLock size={13} />}
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.2)',
                height: 40,
                paddingInline: 12,
                whiteSpace: 'nowrap',
              }}
              onClick={() => navigate('/admin/login')}
            >
              CMS
            </Button>

            <Burger
              opened={drawerOpen}
              onClick={() => setDrawerOpen((o) => !o)}
              hiddenFrom="md"
              color="white"
              size="sm"
              aria-label="Buka menu navigasi"
            />
          </Group>
        </nav>
      </header>

      {/* Mobile Slide-Over Drawer (< 1024px) */}
      <Drawer
        opened={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Group gap={8}>
            <Box w={10} h={10} style={{ borderRadius: '50%', background: 'var(--lime)', border: '2px solid var(--ink)' }} />
            <Text fw={600} size="sm">Navigasi Majalah MODEL</Text>
          </Group>
        }
        size="xs"
        padding="lg"
      >
        <Stack gap={6}>
          {topLevelOrdered.map((item) => {
            const children = childrenMap.get(item.id) || [];
            const isActive = isUrlActive(item.target_url);
            return (
              <Box key={item.id}>
                <Button
                  fullWidth
                  variant={isActive ? 'filled' : 'subtle'}
                  color={isActive ? 'sky' : 'dark'}
                  justify="space-between"
                  rightSection={children.length > 0 ? <IconChevronDown size={14} /> : <IconArrowUpRight size={14} />}
                  radius={12}
                  onClick={() => {
                    handleGo(item.target_url);
                    setDrawerOpen(false);
                  }}
                >
                  {item.label}
                </Button>
                {children.length > 0 && (
                  <Stack gap={4} pl={14} mt={4} mb={6} style={{ borderLeft: '2px solid var(--line)' }}>
                    {children.map((ch) => (
                      <Button
                        key={ch.id}
                        size="xs"
                        variant="subtle"
                        color="dark"
                        justify="flex-start"
                        radius={10}
                        onClick={() => {
                          handleGo(ch.target_url);
                          setDrawerOpen(false);
                        }}
                      >
                        {ch.label}
                      </Button>
                    ))}
                  </Stack>
                )}
              </Box>
            );
          })}
          <Divider my="sm" />
          <Button
            radius={12}
            style={{ background: 'var(--lime)', color: 'var(--ink)' }}
            onClick={() => {
              handleGo(siteSettings.header_cta_url);
              setDrawerOpen(false);
            }}
          >
            {siteSettings.header_cta_label} →
          </Button>
          <Button
            variant="light"
            color="dark"
            radius={12}
            leftSection={<IconLock size={14} />}
            onClick={() => {
              navigate('/admin/login');
              setDrawerOpen(false);
            }}
          >
            Masuk /admin CMS
          </Button>
        </Stack>
      </Drawer>

      {/* Main Dynamic Page Outlet */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Framed Editorial Sky Footer */}
      <footer
        className="ed-canvas"
        style={{
          marginTop: 72,
          marginBottom: 10,
          background: 'linear-gradient(180deg, #4fa4f7 0%, #0b6fe0 55%, #0757c4 100%)',
          color: '#fff',
          padding: '64px 0 28px',
        }}
      >
        <div className="ed-hero-grid-overlay" style={{ opacity: 0.55 }} />
        <div className="ed-wrap" style={{ position: 'relative', zIndex: 2 }}>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing={32}>
            <Box>
              <img
                src="/assets/logo-model.png"
                alt="Majalah MODEL Indonesia"
                style={{ height: 48, width: 'auto', filter: 'brightness(0) invert(1)', marginBottom: 14 }}
              />
              <Text size="sm" c="rgba(255,255,255,0.88)" lh={1.65}>
                Media mode, gaya hidup remaja, dan panggung pencarian talenta nasional sejak 1986 bersama Yayasan Pembina Model Indonesia (YAPMI).
              </Text>
            </Box>

            <Box>
              <Text className="mono-label" c="rgba(255,255,255,0.72)" mb={12}>Rubrik &amp; Kanal</Text>
              <Stack gap={6}>
                {topLevelOrdered.slice(0, 5).map((m) => (
                  <Text
                    key={m.id}
                    size="sm"
                    c="white"
                    style={{ cursor: 'pointer', opacity: 0.94 }}
                    onClick={() => handleGo(m.target_url)}
                  >
                    {m.label}
                  </Text>
                ))}
              </Stack>
            </Box>

            <Box>
              <Text className="mono-label" c="rgba(255,255,255,0.72)" mb={12}>Program Utama</Text>
              <Stack gap={6}>
                <Text size="sm" style={{ cursor: 'pointer' }} onClick={() => handleGo('/vote')}>Pemilihan Cover 2027</Text>
                <Text size="sm" style={{ cursor: 'pointer' }} onClick={() => handleGo('/itm')}>Indonesia Top Model 2027</Text>
                <Text size="sm" style={{ cursor: 'pointer' }} onClick={() => handleGo('/academy')}>YAPMI Academy Class</Text>
                <Text size="sm" style={{ cursor: 'pointer' }} onClick={() => handleGo('/video')}>MStyle TV &amp; Video</Text>
              </Stack>
            </Box>

            <Box>
              <Text className="mono-label" c="rgba(255,255,255,0.72)" mb={12}>Sekretariat &amp; Rekening Resmi</Text>
              <Text size="sm" lh={1.6} c="rgba(255,255,255,0.92)">
                Jl. Pemuda Rawamangun, Jakarta Timur<br />
                WA Redaksi: 0812-8899-1986<br />
                BNI KCU Pemuda Rawamangun<br />
                <strong>5555.12345.7</strong> a.n. YAPMI
              </Text>
            </Box>
          </SimpleGrid>

          {/* Susunan Redaksi */}
          <Box mt={44} pt={28} style={{ borderTop: '1px solid rgba(255,255,255,0.22)' }}>
            <Text fw={600} size="lg" mb={16} style={{ letterSpacing: '-0.02em' }}>
              Susunan Redaksi
            </Text>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing={20}>
              {redaksi.map((r) => (
                <Box key={r.role}>
                  <Text className="mono-label" c="rgba(255,255,255,0.68)" mb={4} style={{ fontSize: 10 }}>
                    {r.role}
                  </Text>
                  <Text size="sm" lh={1.55} c="rgba(255,255,255,0.95)">
                    {r.members}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Box>

          <Group
            justify="space-between"
            mt={34}
            pt={18}
            style={{ borderTop: '1px solid rgba(255,255,255,0.2)' }}
          >
            <Text size="xs" c="rgba(255,255,255,0.84)">
              © 1986–2026 Majalah MODEL Indonesia · Yayasan Pembina Model Indonesia (YAPMI)
            </Text>
            <Text className="mono-label" c="var(--lime)" style={{ fontSize: 10 }}>
              #TOP &amp; KEREN · DIGITAL EDITORIAL HUB
            </Text>
          </Group>
        </div>
      </footer>

      {/* DB-Configurable Floating Music Disc Player */}
      <FloatingMusicPlayer musicConfig={siteSettings.music_json} />
    </Box>
  );
}
