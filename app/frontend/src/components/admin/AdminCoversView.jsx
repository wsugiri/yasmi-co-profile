import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  Modal,
  NumberInput,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Switch,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconEdit, IconPlus, IconStarFilled, IconTrash } from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';

const COVER_PRESETS = [
  { value: '/assets/cover-sep-2026.jpg', label: 'Sampul Sep 2026' },
  { value: '/assets/cover-agu-2026.jpg', label: 'Sampul Agu 2026' },
  { value: '/assets/cover-jul-2026.jpg', label: 'Sampul Jul 2026' },
  { value: '/assets/cover-jun-2026.jpg', label: 'Sampul Jun 2026' },
  { value: '/assets/cover-mei-2026.jpg', label: 'Sampul Mei 2026' },
  { value: '/assets/cover-apr-2026.jpg', label: 'Sampul Apr 2026' },
];

const EMPTY_COVER = {
  id: null,
  edition_code: '',
  month_label: '',
  title: '',
  subtitle: '',
  summary: '',
  cover_image_url: '/assets/cover-sep-2026.jpg',
  pages_count: 112,
  rubrik_count: 18,
  credits_text: 'Studio Editorial YAPMI · Jakarta',
  is_featured: false,
  status: 'PUBLISHED',
};

export function AdminCoversView({ onReloadPublic }) {
  const [covers, setCovers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_COVER);

  const loadCovers = async () => {
    try {
      const res = await adminFetch('/api/admin/covers');
      setCovers(res.data || []);
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Arsip Cover', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCovers();
  }, []);

  const handleSave = async () => {
    if (!form.edition_code.trim() || !form.title.trim()) {
      notifications.show({ title: 'Data Belum Lengkap', message: 'Kode edisi dan judul sampul wajib diisi.', color: 'red' });
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      await adminFetch(isEdit ? `/api/admin/covers/${form.id}` : '/api/admin/covers', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      setModalOpen(false);
      await loadCovers();
      await onReloadPublic?.();
      notifications.show({
        title: isEdit ? 'Edisi Diperbarui' : 'Edisi Baru Ditambahkan',
        message: `${form.edition_code} berhasil disimpan.`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cov) => {
    if (!window.confirm(`Hapus edisi "${cov.edition_code}"?`)) return;
    try {
      await adminFetch(`/api/admin/covers/${cov.id}`, { method: 'DELETE' });
      await loadCovers();
      await onReloadPublic?.();
      notifications.show({ title: 'Edisi Dihapus', message: `${cov.edition_code} dihapus.`, color: 'gray' });
    } catch (err) {
      notifications.show({ title: 'Gagal Menghapus', message: err.message, color: 'red' });
    }
  };

  if (loading) return <Skeleton height={300} radius={18} />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 03 · ARSIP SAMPUL CETAK
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Manajemen Edisi &amp; Arsip Sampul
          </Title>
        </Box>
        <Button
          size="md"
          radius={12}
          leftSection={<IconPlus size={16} />}
          style={{ background: 'var(--ink)', color: 'var(--lime)' }}
          onClick={() => {
            setForm(EMPTY_COVER);
            setModalOpen(true);
          }}
        >
          Tambah Edisi Cover
        </Button>
      </Group>

      <Card p="lg" radius={18} withBorder>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Sampul &amp; Judul</Table.Th>
              <Table.Th>Kode Edisi</Table.Th>
              <Table.Th>Bulan</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {covers.map((c) => (
              <Table.Tr key={c.id}>
                <Table.Td>
                  <Group gap={10} wrap="nowrap">
                    <img
                      src={c.cover_image_url}
                      alt={c.title}
                      style={{ width: 42, height: 54, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <Box>
                      <Group gap={6}>
                        {c.is_featured && <IconStarFilled size={13} color="#E2B23A" title="Edisi Utama" />}
                        <Text fw={600} size="sm" lineClamp={1}>{c.title}</Text>
                      </Group>
                      <Text size="xs" c="dimmed">{c.pages_count} hal · {c.rubrik_count} rubrik</Text>
                    </Box>
                  </Group>
                </Table.Td>
                <Table.Td ff="monospace" fz="xs">{c.edition_code}</Table.Td>
                <Table.Td fz="xs">{c.month_label}</Table.Td>
                <Table.Td>
                  <Badge size="xs" color={c.status === 'PUBLISHED' ? 'teal' : 'yellow'}>
                    {c.status}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <ActionIcon
                      variant="light"
                      color="sky"
                      onClick={() => {
                        setForm({ ...c });
                        setModalOpen(true);
                      }}
                    >
                      <IconEdit size={15} />
                    </ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(c)}>
                      <IconTrash size={15} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        size="lg"
        centered
        title={<Text fw={600}>{form.id ? 'Edit Edisi Sampul' : 'Tambah Edisi Sampul Baru'}</Text>}
      >
        <Stack gap="sm">
          <SimpleGrid cols={2} spacing="sm">
            <TextInput
              label="Kode Edisi"
              placeholder="NO. 413 · OKT 2026"
              required
              value={form.edition_code}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, edition_code: val }));
              }}
            />
            <TextInput
              label="Label Bulan"
              placeholder="Okt 2026"
              value={form.month_label}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, month_label: val }));
              }}
            />
          </SimpleGrid>
          <TextInput
            label="Judul Cover Story"
            required
            value={form.title}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, title: val }));
            }}
          />
          <SimpleGrid cols={2} spacing="sm">
            <TextInput
              label="Subjudul / Tag Edisi"
              value={form.subtitle || ''}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, subtitle: val }));
              }}
            />
            <Select
              label="Status"
              data={['PUBLISHED', 'DRAFT', 'ARCHIVED']}
              value={form.status}
              onChange={(v) => setForm((prev) => ({ ...prev, status: v || 'PUBLISHED' }))}
            />
          </SimpleGrid>
          <SimpleGrid cols={2} spacing="sm">
            <Select
              label="Preset Gambar Sampul"
              data={COVER_PRESETS}
              value={COVER_PRESETS.some((p) => p.value === form.cover_image_url) ? form.cover_image_url : null}
              onChange={(v) => v && setForm((prev) => ({ ...prev, cover_image_url: v }))}
            />
            <TextInput
              label="URL / Path Gambar Sampul"
              value={form.cover_image_url}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, cover_image_url: val }));
              }}
            />
          </SimpleGrid>
          <Textarea
            label="Ringkasan Editorial"
            minRows={3}
            value={form.summary || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, summary: val }));
            }}
          />
          <SimpleGrid cols={3} spacing="sm">
            <NumberInput
              label="Jumlah Halaman"
              value={form.pages_count}
              onChange={(val) => setForm((prev) => ({ ...prev, pages_count: Number(val || 112) }))}
            />
            <NumberInput
              label="Jumlah Rubrik"
              value={form.rubrik_count}
              onChange={(val) => setForm((prev) => ({ ...prev, rubrik_count: Number(val || 18) }))}
            />
            <Box pt={24}>
              <Switch
                label="Edisi Utama"
                checked={Boolean(form.is_featured)}
                onChange={(e) => {
                  const checked = e.currentTarget.checked;
                  setForm((prev) => ({ ...prev, is_featured: checked }));
                }}
              />
            </Box>
          </SimpleGrid>
          <Group justify="flex-end" mt="sm">
            <Button variant="default" radius={10} onClick={() => setModalOpen(false)}>Batal</Button>
            <Button
              radius={10}
              loading={saving}
              leftSection={<IconCheck size={15} />}
              style={{ background: 'var(--ink)', color: 'var(--lime)' }}
              onClick={handleSave}
            >
              Simpan
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
