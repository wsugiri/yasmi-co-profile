import { AppShell, Badge, Button, Group, NavLink, Stack, Text, Title } from '@mantine/core';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_NAV_ITEMS } from '../auth/rbac';

/**
 * Shell B: Protected /admin Backoffice CMS (3-Role RBAC)
 */
export function ShellBAdminCms({ adminRole, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!adminRole) {
    return <Navigate to="/admin/login" replace />;
  }

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => item.roles.includes(adminRole));

  return (
    <AppShell header={{ height: 60 }} navbar={{ width: 250, breakpoint: 'sm' }} padding="md">
      <AppShell.Header px="md" bg="#0F172A">
        <Group h="100%" justify="space-between">
          <Group gap="sm">
            <Title order={4} c="white">📖 MODEL CMS</Title>
            <Badge color="lime" c="dark">{adminRole}</Badge>
          </Group>
          <Group gap="xs">
            <Button size="xs" variant="light" color="blue" onClick={() => navigate('/')}>
              Lihat Website ↗
            </Button>
            <Button size="xs" variant="subtle" color="gray" c="white" onClick={onLogout}>
              Keluar
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm" bg="#111827">
        <Stack gap={4}>
          <Text size="xs" fw={700} c="dimmed" px="xs" tt="uppercase">Backoffice /admin</Text>
          {visibleNav.map((item) => (
            <NavLink
              key={item.path}
              label={item.label}
              active={location.pathname === item.path}
              c="gray.2"
              onClick={() => navigate(item.path)}
            />
          ))}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main bg="#F1F5F9">
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
