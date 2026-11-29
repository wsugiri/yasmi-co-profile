import { useState } from 'react';
import { Badge, Button, Card, Group, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useLocation } from 'react-router-dom';
import { ROLES } from '../auth/rbac';

export function AdminCmsPage({ adminRole, menus, onAddMenu, onTogglePin, pages, onCreatePage }) {
  const location = useLocation();
  const [menuLabel, setMenuLabel] = useState('');
  const [pageTitle, setPageTitle] = useState('');
  const [pageSlug, setPageSlug] = useState('');

  const handleAddMenu = () => {
    if (!menuLabel.trim()) return;
    if (menuLabel.trim().length > 24) {
      notifications.show({ title: 'Maksimal 24 Karakter', message: 'Label menu HEADER maksimal 24 karakter agar anti-wrap.', color: 'red' });
      return;
    }
    onAddMenu(menuLabel.trim());
    setMenuLabel('');
    notifications.show({ title: 'Menu Ditambahkan', message: 'Navbar publik diperbarui (auto-overflow ke Lainnya ▾ bila penuh).', color: 'teal' });
  };

  const handleCreatePage = () => {
    const cleanSlug = pageSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!pageTitle.trim() || !cleanSlug) return;
    onCreatePage(pageTitle.trim(), cleanSlug);
    setPageTitle('');
    setPageSlug('');
    notifications.show({ title: 'Halaman Dipublikasikan', message: `Halaman /${cleanSlug} aktif dan siap ditautkan ke menu.`, color: 'teal' });
  };

  if (location.pathname.includes('/admin/pages')) {
    return (
      <Stack gap="md">
        <Title order={3}>🧩 Dynamic Multi-Page &amp; Section Builder</Title>
        <Card withBorder p="md">
          <Group align="flex-end">
            <TextInput label="Judul Halaman" placeholder="Media Kit 2027" value={pageTitle} onChange={(e) => setPageTitle(e.currentTarget.value)} />
            <TextInput label="Slug URL" placeholder="media-kit" value={pageSlug} onChange={(e) => setPageSlug(e.currentTarget.value)} />
            <Button onClick={handleCreatePage}>+ Buat &amp; Publish Halaman</Button>
          </Group>
        </Card>
        <Card withBorder p="md">
          <Table striped>
            <Table.Thead>
              <Table.Tr><Table.Th>Judul</Table.Th><Table.Th>Slug</Table.Th><Table.Th>Jumlah Blok</Table.Th><Table.Th>Status</Table.Th></Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {pages.map((p) => (
                <Table.Tr key={p.id}>
                  <Table.Td fw={600}>{p.title}</Table.Td>
                  <Table.Td>/{p.slug}</Table.Td>
                  <Table.Td>{p.sections.length} section</Table.Td>
                  <Table.Td><Badge color="teal">{p.status}</Badge></Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Title order={3}>🧭 Dynamic Menu Manager (Single-Row Anti-Wrap)</Title>
      {adminRole === ROLES.SUPER_ADMIN && (
        <Card withBorder p="md">
          <Group align="flex-end">
            <TextInput
              label="Label Menu HEADER (Maks. 24 Karakter)"
              placeholder="Contoh: Media Kit"
              maxLength={24}
              value={menuLabel}
              onChange={(e) => setMenuLabel(e.currentTarget.value)}
            />
            <Button onClick={handleAddMenu}>+ Tambah Menu</Button>
          </Group>
        </Card>
      )}
      <Card withBorder p="md">
        <Table striped>
          <Table.Thead>
            <Table.Tr><Table.Th>Label</Table.Th><Table.Th>Target URL</Table.Th><Table.Th>Prioritas Anti-Wrap</Table.Th></Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {menus.map((m) => (
              <Table.Tr key={m.id}>
                <Table.Td fw={600}>{m.label}</Table.Td>
                <Table.Td>{m.target_url}</Table.Td>
                <Table.Td>
                  <Button
                    size="xs"
                    variant={m.is_pinned ? 'filled' : 'light'}
                    disabled={adminRole !== ROLES.SUPER_ADMIN}
                    onClick={() => onTogglePin(m.id)}
                  >
                    {m.is_pinned ? '📌 PINNED' : 'Auto-Overflow'}
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}
