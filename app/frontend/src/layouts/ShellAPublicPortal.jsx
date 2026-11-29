import { useEffect, useRef, useState } from 'react';
import { Box, Burger, Button, Container, Drawer, Group, Menu, Stack, Text, Title } from '@mantine/core';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

/**
 * Shell A: Public Multi-Page Magazine Portal
 * Implements Strict Single-Row No-Wrap Horizontal Navbar with Priority+ Overflow ("Lainnya ▾")
 */
export function ShellAPublicPortal({ siteSettings, menus }) {
  const navigate = useNavigate();
  const location = useLocation();
  const centerRef = useRef(null);
  const [maxSlots, setMaxSlots] = useState(6);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const updateSlots = () => {
      const width = centerRef.current?.clientWidth || window.innerWidth - 360;
      setMaxSlots(Math.max(2, Math.floor((width - 110) / 108)));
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

  const visibleMenus = menus.filter((m) => m.is_visible);
  const ordered = [
    ...visibleMenus.filter((m) => m.is_pinned),
    ...visibleMenus.filter((m) => !m.is_pinned),
  ];
  const primary = ordered.slice(0, maxSlots);
  const overflow = ordered.slice(maxSlots);
  const { sky1, sky2, lime } = siteSettings.theme_tokens_json;

  return (
    <Box bg="#F8FAFC" mih="100vh">
      <Box
        mx="sm"
        mt="sm"
        px="md"
        py="xs"
        style={{
          borderRadius: 20,
          background: `linear-gradient(135deg, ${sky1}, ${sky2})`,
          color: '#fff',
        }}
      >
        <Group justify="space-between" wrap="nowrap" gap="md">
          <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <Box
              w={34}
              h={34}
              bg="white"
              style={{ borderRadius: 8, display: 'grid', placeItems: 'center', color: sky1, fontWeight: 800 }}
            >
              M
            </Box>
            <Box style={{ whiteSpace: 'nowrap' }}>
              <Text fw={700} size="sm" lh={1.1}>{siteSettings.site_name}</Text>
              <Text size="xs" opacity={0.85}>{siteSettings.tagline}</Text>
            </Box>
          </Group>

          {/* Center Horizontal Nav: Strictly Single-Row No-Wrap */}
          <Group
            ref={centerRef}
            visibleFrom="md"
            justify="center"
            wrap="nowrap"
            gap={4}
            style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}
          >
            {primary.map((item) => (
              <Button
                key={item.id}
                size="xs"
                radius="xl"
                variant={location.pathname === item.target_url ? 'white' : 'subtle'}
                color={location.pathname === item.target_url ? 'blue' : 'gray'}
                c={location.pathname === item.target_url ? sky1 : 'white'}
                style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                onClick={() => navigate(item.target_url)}
              >
                {item.label}
              </Button>
            ))}

            {overflow.length > 0 && (
              <Menu shadow="md" width={200} position="bottom-end">
                <Menu.Target>
                  <Button
                    size="xs"
                    radius="xl"
                    style={{
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      background: 'rgba(14,14,16,0.32)',
                      color: lime,
                    }}
                  >
                    Lainnya ▾ ({overflow.length})
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  {overflow.map((item) => (
                    <Menu.Item key={item.id} onClick={() => navigate(item.target_url)}>
                      {item.label}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            )}
          </Group>

          <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
            <Button
              size="xs"
              radius="xl"
              style={{ background: lime, color: '#0E0E10', fontWeight: 700, whiteSpace: 'nowrap' }}
              onClick={() => navigate(siteSettings.header_cta_url)}
            >
              {siteSettings.header_cta_label} →
            </Button>
            <Button size="xs" radius="xl" variant="light" color="gray" c="white" onClick={() => navigate('/admin/login')}>
              /admin
            </Button>
            <Burger opened={drawerOpen} onClick={() => setDrawerOpen((o) => !o)} hiddenFrom="md" color="white" size="sm" />
          </Group>
        </Group>
      </Box>

      <Drawer opened={drawerOpen} onClose={() => setDrawerOpen(false)} title="Menu Navigasi">
        <Stack gap="xs">
          {visibleMenus.map((item) => (
            <Button
              key={item.id}
              variant="light"
              justify="flex-start"
              onClick={() => {
                navigate(item.target_url);
                setDrawerOpen(false);
              }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      </Drawer>

      <Container size="lg" py="lg">
        <Outlet />
      </Container>

      <Box mx="sm" mb="sm" p="lg" style={{ borderRadius: 20, background: sky1, color: '#fff' }}>
        <Container size="lg" px={0}>
          <Group justify="space-between" align="flex-start">
            <div>
              <Title order={4}>{siteSettings.site_name}</Title>
              <Text size="xs" opacity={0.85} mt={4}>
                Yayasan Pembina Model Indonesia (YAPMI) · PT Rumah Produksi Yapmi Film · Est. 1986
              </Text>
            </div>
            <Text size="xs" opacity={0.85}>
              Rekening Resmi: BNI KCU Pemuda Rawamangun · 5555.12345.7
            </Text>
          </Group>
        </Container>
      </Box>
    </Box>
  );
}
