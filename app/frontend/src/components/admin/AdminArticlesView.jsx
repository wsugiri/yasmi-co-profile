import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  Modal,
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
import { IconCheck, IconEdit, IconExternalLink, IconPlus, IconStarFilled, IconTrash } from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';

const PRESET_IMAGES = [
  { value: '/content/assets/fashion-ratie-batubara.jpg', label: 'Fashion — Batik Batu Bara' },
  { value: '/content/assets/fashion-tren-remaja.jpg', label: 'Fashion — Tren Remaja Urban' },
  { value: '/content/assets/fashion-kebaya.jpg', label: 'Fashion — Kebaya Modern' },
  { value: '/content/assets/fashion-modest.jpg', label: 'Fashion — Modest Wear' },
  { value: '/content/assets/grand-final-2026-panggung.jpg', label: 'Event — Grand Final Panggung' },
  { value: '/content/assets/grand-final-2026-pemenang.jpg', label: 'Event — Pemenang Grand Final' },
  { value: '/content/assets/artis-agnez.jpg', label: 'Artis — Agnez Mo' },
  { value: '/content/assets/aktor-maudy.jpg', label: 'Aktor — Maudy Ayunda' },
  { value: '/content/assets/aktor-nicholas.jpg', label: 'Aktor — Nicholas Saputra' },
  { value: '/content/assets/wisata-pagaruyung.jpg', label: 'Wisata — Istano Basa Pagaruyung' },
  { value: '/content/assets/mode-runway.jpg', label: 'Mode — Runway Editorial' },
];

const EMPTY_FORM = {
  id: null,
  category_id: 'cat_fashion',
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  cover_image_url: '/content/assets/fashion-tren-remaja.jpg',
  author_name: 'Redaksi MODEL',
  read_time_label: '4 mnt baca',
  status: 'PUBLISHED',
  is_headline: false,
  credits_json: { fotografer: 'Studio YAPMI', stylist: 'Tim Mode MODEL', lokasi: 'Jakarta' },
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function AdminArticlesView({ onReloadPublic }) {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);

  const loadArticles = async () => {
    try {
      const res = await adminFetch('/api/admin/articles');
      setArticles(res.data?.articles || []);
      setCategories(res.data?.categories || []);
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Berita', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || 'cat_fashion',
    });
    setSlugTouched(false);
    setModalOpen(true);
  };

  const openEdit = (art) => {
    setForm({
      id: art.id,
      category_id: art.category_id,
      title: art.title,
      slug: art.slug,
      excerpt: art.excerpt,
      body: art.body,
      cover_image_url: art.cover_image_url,
      author_name: art.author_name,
      read_time_label: art.read_time_label,
      status: art.status,
      is_headline: Boolean(art.is_headline),
      credits_json: {
        fotografer: art.credits_json?.fotografer || '',
        stylist: art.credits_json?.stylist || '',
        lokasi: art.credits_json?.lokasi || '',
      },
    });
    setSlugTouched(true);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.slug.trim() || !form.excerpt.trim() || !form.body.trim()) {
      notifications.show({
        title: 'Data Belum Lengkap',
        message: 'Judul, slug, ringkasan spoiler, dan isi berita wajib diisi.',
        color: 'red',
      });
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      await adminFetch(isEdit ? `/api/admin/articles/${form.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      setModalOpen(false);
      await loadArticles();
      await onReloadPublic?.();
      notifications.show({
        title: isEdit ? 'Berita Diperbarui' : 'Berita Baru Diterbitkan',
        message: `Artikel "${form.title}" berhasil disimpan (/berita/${form.slug}).`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan Berita', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (art) => {
    if (!window.confirm(`Hapus permanen berita "${art.title}"?`)) return;
    try {
      await adminFetch(`/api/admin/articles/${art.id}`, { method: 'DELETE' });
      await loadArticles();
      await onReloadPublic?.();
      notifications.show({ title: 'Berita Dihapus', message: `"${art.title}" telah dihapus.`, color: 'gray' });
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
            MODUL 03 · EDITORIAL PORTAL BERITA
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Manajemen Berita &amp; Artikel (`/berita/:slug`)
          </Title>
        </Box>
        <Button
          size="md"
          radius={12}
          leftSection={<IconPlus size={16} />}
          style={{ background: 'var(--ink)', color: 'var(--lime)' }}
          onClick={openCreate}
        >
          Tulis Berita Baru
        </Button>
      </Group>

      <Card p="lg" radius={18} withBorder>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Artikel</Table.Th>
              <Table.Th>Rubrik</Table.Th>
              <Table.Th>Slug URL</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {articles.map((art) => (
              <Table.Tr key={art.id}>
                <Table.Td>
                  <Group gap={10} wrap="nowrap">
                    <img
                      src={art.cover_image_url}
                      alt={art.title}
                      style={{ width: 52, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <Box>
                      <Group gap={6}>
                        {art.is_headline && <IconStarFilled size={13} color="#E2B23A" title="Headline Utama" />}
                        <Text fw={600} size="sm" lineClamp={1}>{art.title}</Text>
                      </Group>
                      <Text size="xs" c="dimmed">{art.author_name} · {art.read_time_label}</Text>
                    </Box>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Badge size="xs" color="dark" variant="light">{art.category_name}</Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap={4} wrap="nowrap">
                    <Text ff="monospace" fz="xs">/berita/{art.slug}</Text>
                    <ActionIcon
                      size="xs"
                      variant="subtle"
                      component="a"
                      href={`/berita/${art.slug}`}
                      target="_blank"
                      title="Buka halaman artikel publik"
                    >
                      <IconExternalLink size={13} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Badge
                    size="xs"
                    color={art.status === 'PUBLISHED' ? 'teal' : art.status === 'DRAFT' ? 'yellow' : 'gray'}
                  >
                    {art.status}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <ActionIcon variant="light" color="sky" onClick={() => openEdit(art)} title="Edit berita">
                      <IconEdit size={15} />
                    </ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(art)} title="Hapus berita">
                      <IconTrash size={15} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Create / Edit Article Modal */}
      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        size="xl"
        centered
        title={
          <Text fw={600} size="md">
            {form.id ? 'Edit Berita Redaksi' : 'Tulis Berita Baru'}
          </Text>
        }
      >
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              label="Judul Berita"
              placeholder="Contoh: Pesona Tenun Nusantara di Runway Jakarta 2027"
              required
              value={form.title}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({
                  ...prev,
                  title: val,
                  slug: slugTouched ? prev.slug : slugify(val),
                }));
              }}
            />
            <TextInput
              label="Slug URL (/berita/:slug)"
              placeholder="pesona-tenun-nusantara-2027"
              required
              value={form.slug}
              onChange={(e) => {
                const val = slugify(e.currentTarget.value);
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: val }));
              }}
            />
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <Select
              label="Rubrik / Kategori"
              data={categories.map((c) => ({ value: c.id, label: c.name }))}
              value={form.category_id}
              onChange={(v) => setForm((prev) => ({ ...prev, category_id: v || 'cat_fashion' }))}
            />
            <Select
              label="Status Publikasi"
              data={[
                { value: 'PUBLISHED', label: 'PUBLISHED (Tampil Publik)' },
                { value: 'DRAFT', label: 'DRAFT (Simpan Sementara)' },
                { value: 'ARCHIVED', label: 'ARCHIVED (Arsip)' },
              ]}
              value={form.status}
              onChange={(v) => setForm((prev) => ({ ...prev, status: v || 'PUBLISHED' }))}
            />
            <Box pt={24}>
              <Switch
                label="Jadikan Headline Utama"
                checked={form.is_headline}
                onChange={(e) => {
                  const checked = e.currentTarget.checked;
                  setForm((prev) => ({ ...prev, is_headline: checked }));
                }}
              />
            </Box>
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" style={{ alignItems: 'end' }}>
            <Select
              label="Pilih Foto Editorial (Aset Lokal)"
              data={PRESET_IMAGES}
              value={PRESET_IMAGES.some((p) => p.value === form.cover_image_url) ? form.cover_image_url : null}
              placeholder="Pilih preset foto atau isi URL manual di kanan"
              onChange={(v) => v && setForm((prev) => ({ ...prev, cover_image_url: v }))}
            />
            <TextInput
              label="URL / Path Foto Sampul"
              value={form.cover_image_url}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, cover_image_url: val }));
              }}
            />
          </SimpleGrid>

          {form.cover_image_url && (
            <Box style={{ height: 160, borderRadius: 12, overflow: 'hidden', background: '#111' }}>
              <img
                src={form.cover_image_url}
                alt="Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
              />
            </Box>
          )}

          <Textarea
            label="Ringkasan / Spoiler (tampil di kartu Beranda & Portal Berita)"
            minRows={2}
            required
            value={form.excerpt}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, excerpt: val }));
            }}
          />

          <Textarea
            label="Isi Berita Lengkap (tampil di /berita/:slug)"
            minRows={6}
            required
            value={form.body}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, body: val }));
            }}
          />

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <TextInput
              label="Penulis"
              value={form.author_name}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, author_name: val }));
              }}
            />
            <TextInput
              label="Estimasi Baca"
              value={form.read_time_label}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({ ...prev, read_time_label: val }));
              }}
            />
            <TextInput
              label="Lokasi Liputan"
              value={form.credits_json?.lokasi || ''}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setForm((prev) => ({
                  ...prev,
                  credits_json: { ...prev.credits_json, lokasi: val },
                }));
              }}
            />
          </SimpleGrid>

          <Group justify="flex-end" mt="sm">
            <Button variant="default" radius={10} onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button
              radius={10}
              loading={saving}
              leftSection={<IconCheck size={16} />}
              style={{ background: 'var(--ink)', color: 'var(--lime)' }}
              onClick={handleSave}
            >
              {form.id ? 'Simpan Perubahan' : 'Terbitkan Berita'}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
