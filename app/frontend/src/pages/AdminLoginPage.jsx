import { Badge, Button, Card, Container, Stack, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { ROLES } from '../auth/rbac';

export function AdminLoginPage({ onLogin }) {
  const navigate = useNavigate();

  const handleSelectRole = (role) => {
    onLogin(role);
    if (role === ROLES.EVENT_FINANCE) navigate('/admin/voting/orders');
    else navigate('/admin/menus');
  };

  return (
    <Container size="xs" py={80}>
      <Card withBorder p="xl" radius="lg" shadow="sm">
        <Badge color="blue" mb="xs">CMS AUTH · /admin/login</Badge>
        <Title order={2}>Login Backoffice Redaksi</Title>
        <Text size="sm" c="dimmed" mt={4} mb="lg">
          Pilih peran untuk masuk ke konsol CMS Majalah MODEL Indonesia (YAPMI):
        </Text>
        <Stack gap="sm">
          <Button size="md" color="blue" onClick={() => handleSelectRole(ROLES.SUPER_ADMIN)}>
            👑 Masuk sebagai SUPER_ADMIN (Full CMS)
          </Button>
          <Button size="md" color="teal" onClick={() => handleSelectRole(ROLES.EDITOR_REDAKSI)}>
            ✍️ Masuk sebagai EDITOR_REDAKSI (Konten &amp; Halaman)
          </Button>
          <Button size="md" variant="light" color="dark" onClick={() => handleSelectRole(ROLES.EVENT_FINANCE)}>
            💳 Masuk sebagai EVENT_FINANCE (Rekonsiliasi Vote)
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}
