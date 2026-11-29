import { AppShell, Badge, Box, Button, Group, NavLink, Stack, Text } from '@mantine/core';
import {
  IconArrowUpRight,
  IconBook2,
  IconCalendarEvent,
  IconChartBar,
  IconCreditCard,
  IconLayoutGrid,
  IconListDetails,
  IconLogout,
  IconMenu2,
  IconNews,
  IconPalette,
  IconSpeakerphone,
} from '@tabler/icons-react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_NAV_ITEMS } from '../auth/rbac';

const NAV_ICONS = {
  '/admin/dashboard': IconChartBar,
  '/admin/appearance': IconPalette,
  '/admin/menus': IconMenu2,
  '/admin/pages': IconLayoutGrid,
  '/admin/covers': IconBook2,
  '/admin/articles': IconNews,
  '/admin/programs': IconCalendarEvent,
  '/admin/voting/orders': IconCreditCard,
  '/admin/sponsorship': IconSpeakerphone,
  '/admin/audit-logs': IconListDetails,
};

/**
 * Shell B: Protected /admin Editorial Studio CMS (JWT + 3-Role RBAC)
 */
export function ShellBAdminCms({ adminSession, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!adminSession?.token || !adminSession?.user?.role) {
    return <Navigate to="/admin/login" replace />;
  }

  const { user } = adminSession;
  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <AppShell header={{ height: 64 }} navbar={{ width: 268, breakpoint: 'sm' }} padding="lg">
      <AppShell.Header
        px="lg"
        style={{
          background: '#0E0E10',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Group h="100%" justify="space-between" wrap="nowrap">
          <Group gap={12} wrap="nowrap">
            <img
              src="/assets/logo-model.png"
              alt="Majalah MODEL"
              style={{ height: 28, width: 'auto', filter: 'brightness(0) invert(1)' }}
            />
            <Badge
              radius={6}
              style={{
                background: 'var(--lime)',
                color: 'var(--ink)',
                fontFamily: 'var(--mono)',
                fontSize: 10,
              }}
            >
              {user.role}
            </Badge>
            <Text visibleFrom="md" size="xs" c="rgba(255,255,255,0.65)">
              {user.full_name} ({user.email})
            </Text>
          </Group>

          <Group gap={8} wrap="nowrap">
            <Button
              size="xs"
              radius={10}
              variant="light"
              color="sky"
              rightSection={<IconArrowUpRight size={14} />}
              onClick={() => navigate('/')}
            >
              Lihat Portal Publik
            </Button>
            <Button
              size="xs"
              radius={10}
              variant="subtle"
              c="rgba(255,255,255,0.8)"
              leftSection={<IconLogout size={14} />}
              onClick={onLogout}
            >
              Keluar
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        p="md"
        style={{
          background: '#0E0E10',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Stack gap={6}>
          <Text className="mono-label" c="rgba(255,255,255,0.45)" px="xs" mb={4} style={{ fontSize: 10 }}>
            EDITORIAL STUDIO CMS
          </Text>
          {visibleNav.map((item) => {
            const IconComp = NAV_ICONS[item.path] || IconLayoutGrid;
            const active = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                label={item.label.replace(/^[^\w\s]+\s*/, '')}
                leftSection={<IconComp size={17} />}
                active={active}
                onClick={() => navigate(item.path)}
                style={{
                  borderRadius: 12,
                  background: active ? 'var(--lime)' : 'transparent',
                  color: active ? 'var(--ink)' : 'rgba(255,255,255,0.82)',
                  fontWeight: active ? 600 : 500,
                }}
              />
            );
          })}
        </Stack>

        <Box
          mt="auto"
          p={14}
          style={{
            borderRadius: 14,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Text className="mono-label" c="var(--lime)" style={{ fontSize: 9.5 }}>
            LIVE SYNC AKTIF
          </Text>
          <Text size="xs" c="rgba(255,255,255,0.7)" mt={4} lh={1.45}>
            Perubahan di Studio CMS langsung tersimpan ke server dan tercatat di Audit Log.
          </Text>
        </Box>
      </AppShell.Navbar>

      <AppShell.Main bg="#F4F5F7">
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
