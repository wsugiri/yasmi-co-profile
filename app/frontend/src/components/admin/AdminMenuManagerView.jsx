import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowDown, IconArrowUp, IconCheck, IconPin, IconPlus, IconTrash } from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';
import { ROLES } from '../../auth/rbac';

export function AdminMenuManagerView({ adminRole, onReloadPublic }) {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('/tentang');
  const [newParentId, setNewParentId] = useState('');

  const isSuperAdmin = adminRole === ROLES.SUPER_ADMIN;

  useEffect(() => {
    adminFetch('/api/admin/menus')
      .then((res) => setMenus(res.data || []))
      .catch((err) => notifications.show({ title: 'Gagal Memuat Menu', message: err.message, color: 'red' }))
      .finally(() => setLoading(false));
  }, []);

  const topLevelOptions = [
    { value: '', label: 'Menu Utama (Level 1 — Baris Header)' },
    ...menus
      .filter((m) => !m.parent_id)
      .map((m) => ({ value: m.id, label: `Submenu di bawah "${m.label}"` })),
  ];

  const handleAdd = () => {
    const cleanLabel = newLabel.trim();
    if (!cleanLabel) return;
    if (!newParentId && cleanLabel.length > 24) {
      notifications.show({
        title: 'Maksimal 24 Karakter',
        message: 'Label menu HEADER level 1 wajib ≤ 24 karakter agar anti-wrap.',
        color: 'red',
      });
      return;
    }
    const nextItem = {
      id: `m_${Date.now()}`,
      location: 'HEADER',
      parent_id: newParentId || null,
      label: cleanLabel,
      link_type: 'INTERNAL_PAGE',
      target_url: newUrl.trim() || '/',
      is_pinned: false,
      sort_order: menus.length + 1,
      is_visible: true,
    };
    setMenus((prev) => [...prev, nextItem]);
    setNewLabel('');
  };

  const moveItem = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= menus.length) return;
    const copy = [...menus];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setMenus(copy.map((item, i) => ({ ...item, sort_order: i + 1 })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/menus', {
        method: 'PUT',
        body: JSON.stringify({
          menus: menus.map((m, idx) => ({ ...m, sort_order: idx + 1 })),
        }),
      });
      setMenus(res.data || []);
      await onReloadPublic?.();
      notifications.show({
        title: 'Menu Disimpan',
        message: 'Struktur navbar publik & dropdown diperbarui.',
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Validasi / Simpan Gagal', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height={300} radius={18} />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 01 · SINGLE-ROW ANTI-WRAP NAVBAR
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Dynamic Menu Manager (2-Level Dropdown)
          </Title>
        </Box>
        {isSuperAdmin && (
          <Button
            size="md"
            radius={12}
            loading={saving}
            leftSection={<IconCheck size={16} />}
            style={{ background: 'var(--ink)', color: 'var(--lime)' }}
            onClick={handleSave}
          >
            Simpan
          </Button>
        )}
      </Group>

      {isSuperAdmin && (
        <Card p="lg" radius={18} withBorder>
          <Text fw={600} size="sm" mb="sm">Tambah Menu / Submenu Baru</Text>
          <SimpleGrid cols={{ base: 1, sm: 4 }} spacing="sm" style={{ alignItems: 'end' }}>
            <TextInput
              label="Label Menu (≤ 24 kar.)"
              placeholder="Contoh: Media Kit"
              maxLength={24}
              value={newLabel}
              onChange={(e) => setNewLabel(e.currentTarget.value)}
            />
            <TextInput
              label="Target URL"
              placeholder="/media-kit"
              value={newUrl}
              onChange={(e) => setNewUrl(e.currentTarget.value)}
            />
            <Select
              label="Posisi / Parent"
              data={topLevelOptions}
              value={newParentId}
              onChange={(v) => setNewParentId(v || '')}
            />
            <Button radius={10} leftSection={<IconPlus size={15} />} onClick={handleAdd}>
              Tambah ke Daftar
            </Button>
          </SimpleGrid>
        </Card>
      )}

      <Card p="lg" radius={18} withBorder>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Urutan</Table.Th>
              <Table.Th>Label &amp; Level</Table.Th>
              <Table.Th>Target URL</Table.Th>
              <Table.Th>Prioritas Anti-Wrap</Table.Th>
              <Table.Th>Tampil</Table.Th>
              {isSuperAdmin && <Table.Th>Hapus</Table.Th>}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {menus.map((m, idx) => {
              const parent = m.parent_id ? menus.find((p) => p.id === m.parent_id) : null;
              return (
                <Table.Tr key={m.id}>
                  <Table.Td>
                    <Group gap={4} wrap="nowrap">
                      <ActionIcon size="sm" variant="subtle" disabled={!isSuperAdmin || idx === 0} onClick={() => moveItem(idx, -1)}>
                        <IconArrowUp size={14} />
                      </ActionIcon>
                      <ActionIcon size="sm" variant="subtle" disabled={!isSuperAdmin || idx === menus.length - 1} onClick={() => moveItem(idx, 1)}>
                        <IconArrowDown size={14} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={8}>
                      <Text fw={parent ? 400 : 600} pl={parent ? 16 : 0}>
                        {parent ? `↳ ${m.label}` : m.label}
                      </Text>
                      {parent && <Badge size="xs" variant="light" color="gray">Sub: {parent.label}</Badge>}
                    </Group>
                  </Table.Td>
                  <Table.Td ff="monospace" fz="xs">{m.target_url}</Table.Td>
                  <Table.Td>
                    {!parent ? (
                      <Button
                        size="xs"
                        radius={8}
                        variant={m.is_pinned ? 'filled' : 'light'}
                        color={m.is_pinned ? 'dark' : 'gray'}
                        leftSection={<IconPin size={12} />}
                        disabled={!isSuperAdmin}
                        onClick={() =>
                          setMenus((prev) =>
                            prev.map((x) => (x.id === m.id ? { ...x, is_pinned: !x.is_pinned } : x))
                          )
                        }
                      >
                        {m.is_pinned ? 'PINNED' : 'Auto-Overflow'}
                      </Button>
                    ) : (
                      <Text size="xs" c="dimmed">Dropdown</Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Switch
                      size="sm"
                      checked={m.is_visible}
                      disabled={!isSuperAdmin}
                      onChange={(e) => {
                        const checked = e.currentTarget.checked;
                        setMenus((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, is_visible: checked } : x))
                        );
                      }}
                    />
                  </Table.Td>
                  {isSuperAdmin && (
                    <Table.Td>
                      <ActionIcon
                        color="red"
                        variant="subtle"
                        onClick={() =>
                          setMenus((prev) => prev.filter((x) => x.id !== m.id && x.parent_id !== m.id))
                        }
                      >
                        <IconTrash size={15} />
                      </ActionIcon>
                    </Table.Td>
                  )}
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}
