import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Divider,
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
import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowUp,
  IconCheck,
  IconCopy,
  IconEye,
  IconLayoutGrid,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';

const SECTION_CATALOG = [
  { type: 'HERO_MAGAZINE', label: 'Hero Kipas Sampul', desc: 'Banner biru + kipas 3 cover + stamp' },
  { type: 'TICKER_STRIP', label: 'Ticker Pengumuman', desc: 'Running text dari Site Settings' },
  { type: 'ABOUT_STATS', label: 'About Bento Stats', desc: 'Statement + 4 kartu metrik YAPMI' },
  { type: 'COVER_FEATURED', label: 'Cover Story + Arsip', desc: 'Sampul edisi terbaru & grid 2026' },
  { type: 'COVER_ARCHIVE', label: 'Arsip Cover Bulanan', desc: 'Grid arsip sampul majalah' },
  { type: 'NEWS_GRID', label: 'Portal Berita Grid', desc: 'Headline + filter rubrik + kartu berita' },
  { type: 'COVER_CONTEST_BAND', label: 'Cover 2027 Blue Band', desc: 'Band biru kontes & alumni marquee' },
  { type: 'VOTE_PANEL', label: 'Panel Paid Voting', desc: 'Finalis 4:5 + Sticky Leaderboard + Checkout' },
  { type: 'ITM_SHOWCASE', label: 'ITM 2027 Showcase', desc: 'Tab kategori + Golden Ticket + syarat' },
  { type: 'VIDEO_GALLERY', label: 'Galeri Video MStyle TV', desc: 'Kartu video dokumentasi runway' },
  { type: 'EVENT_AGENDA', label: 'Agenda Liputan', desc: 'Daftar jadwal audisi & grand final' },
  { type: 'ACADEMY_CLASSES', label: 'YAPMI Academy', desc: 'Kartu kelas Basic & Advance' },
  { type: 'PARTNER_PROMO', label: 'Mitra Edisi & Kontak', desc: 'Slot sponsor + kontak + newsletter' },
  { type: 'CONTACT_NEWSLETTER', label: 'Kontak & Newsletter', desc: 'Sekretariat YAPMI + form langganan' },
  { type: 'RICH_TEXT_EDITORIAL', label: 'Teks Editorial Bebas', desc: 'Judul & paragraf informasi custom' },
  { type: 'PHOTO_GALLERY', label: 'Galeri Foto Editorial', desc: 'Showcase dokumentasi foto' },
];

const TEMPLATES = {
  info: [
    { section_type: 'RICH_TEXT_EDITORIAL', is_visible: true, config_json: { heading: 'Informasi Resmi', body: 'Tulis informasi lengkap halaman Anda di sini.' } },
    { section_type: 'CONTACT_NEWSLETTER', is_visible: true, config_json: {} },
  ],
  campaign: [
    { section_type: 'HERO_MAGAZINE', is_visible: true, config_json: { heading: 'Kampanye Spesial YAPMI', subtitle: 'Program terbaru Majalah MODEL Indonesia.' } },
    { section_type: 'EVENT_AGENDA', is_visible: true, config_json: { heading: 'Jadwal Kegiatan' } },
    { section_type: 'VOTE_PANEL', is_visible: true, config_json: {} },
  ],
  blank: [],
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function AdminPagesView({ onReloadPublic }) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Create Page modal state
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newTemplate, setNewTemplate] = useState('info');
  const [newStatus, setNewStatus] = useState('DRAFT');

  // Active Page Builder state
  const [editingPage, setEditingPage] = useState(null);
  const [selectedSecIdx, setSelectedSecIdx] = useState(0);

  const loadPages = async () => {
    try {
      const res = await adminFetch('/api/admin/pages');
      setPages(res.data || []);
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Halaman', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const handleCreatePage = async () => {
    if (!newTitle.trim() || !newSlug.trim()) return;
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/pages', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: slugify(newSlug),
          status: newStatus,
          sections: TEMPLATES[newTemplate] || [],
        }),
      });
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      await loadPages();
      await onReloadPublic?.();
      notifications.show({
        title: 'Halaman Dibuat',
        message: `Halaman "/${res.data.slug}" (${res.data.status}) berhasil dibuat.`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Membuat Halaman', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePage = async (page) => {
    if (page.is_homepage) return;
    if (!window.confirm(`Hapus permanen halaman "${page.title}" (/${page.slug})?`)) return;
    try {
      await adminFetch(`/api/admin/pages/${page.id}`, { method: 'DELETE' });
      await loadPages();
      await onReloadPublic?.();
      notifications.show({ title: 'Halaman Dihapus', message: `"/${page.slug}" dihapus.`, color: 'gray' });
    } catch (err) {
      notifications.show({ title: 'Gagal Menghapus', message: err.message, color: 'red' });
    }
  };

  const handlePreviewDraft = async (page) => {
    try {
      if (page.status === 'PUBLISHED') {
        window.open(page.is_homepage ? '/' : `/${page.slug}`, '_blank');
        return;
      }
      const res = await adminFetch(`/api/admin/pages/${page.id}/preview-token`, { method: 'POST' });
      const token = res.data?.preview_token;
      window.open(`/${page.slug}?preview_token=${encodeURIComponent(token)}`, '_blank');
    } catch (err) {
      notifications.show({ title: 'Gagal Membuka Preview', message: err.message, color: 'red' });
    }
  };

  const handleSaveBuilder = async (overrideStatus = null) => {
    if (!editingPage) return;
    setSaving(true);
    try {
      const nextStatus = overrideStatus || editingPage.status;
      await adminFetch(`/api/admin/pages/${editingPage.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editingPage.title,
          slug: editingPage.slug,
          seo_title: editingPage.seo_title,
          seo_description: editingPage.seo_description,
          status: nextStatus,
          sections: editingPage.sections,
        }),
      });
      setEditingPage((prev) => ({ ...prev, status: nextStatus }));
      await loadPages();
      await onReloadPublic?.();
      notifications.show({
        title: nextStatus === 'PUBLISHED' ? 'Halaman Dipublikasikan' : 'Perubahan Disimpan',
        message: `Halaman "/${editingPage.slug}" & ${editingPage.sections.length} blok berhasil disimpan.`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const addSectionToCanvas = (type, label) => {
    setEditingPage((prev) => {
      const next = [
        ...(prev.sections || []),
        {
          id: `tmp_${Date.now()}`,
          section_type: type,
          sort_order: (prev.sections?.length || 0) + 1,
          is_visible: true,
          config_json: { heading: label, body: '' },
        },
      ];
      setSelectedSecIdx(next.length - 1);
      return { ...prev, sections: next };
    });
  };

  const moveSection = (idx, dir) => {
    setEditingPage((prev) => {
      const arr = [...prev.sections];
      const target = idx + dir;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      setSelectedSecIdx(target);
      return { ...prev, sections: arr };
    });
  };

  const duplicateSection = (idx) => {
    setEditingPage((prev) => {
      const arr = [...prev.sections];
      const clone = { ...arr[idx], id: `tmp_${Date.now()}`, config_json: { ...(arr[idx].config_json || {}) } };
      arr.splice(idx + 1, 0, clone);
      setSelectedSecIdx(idx + 1);
      return { ...prev, sections: arr };
    });
  };

  const removeSection = (idx) => {
    setEditingPage((prev) => {
      const arr = prev.sections.filter((_, i) => i !== idx);
      setSelectedSecIdx(Math.max(0, Math.min(selectedSecIdx, arr.length - 1)));
      return { ...prev, sections: arr };
    });
  };

  if (loading) return <Skeleton height={300} radius={18} />;

  /* ================= 3-COLUMN STRUCTURED SECTION BUILDER ================= */
  if (editingPage) {
    const selectedSection = editingPage.sections?.[selectedSecIdx] || null;

    return (
      <Stack gap="md">
        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
          <Group gap="sm">
            <Button
              variant="default"
              size="xs"
              radius={10}
              leftSection={<IconArrowLeft size={14} />}
              onClick={() => setEditingPage(null)}
            >
              Semua Halaman
            </Button>
            <Box>
              <Group gap={8}>
                <Title order={3} style={{ letterSpacing: '-0.03em' }}>
                  Builder: {editingPage.title}
                </Title>
                <Badge size="xs" color={editingPage.status === 'PUBLISHED' ? 'teal' : 'yellow'}>
                  {editingPage.status}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed" ff="monospace">
                /{editingPage.slug} · {editingPage.sections.length} blok terstruktur
              </Text>
            </Box>
          </Group>

          <Group gap={8}>
            <Button
              variant="light"
              color="dark"
              size="sm"
              radius={10}
              leftSection={<IconEye size={15} />}
              onClick={() => handlePreviewDraft(editingPage)}
            >
              {editingPage.status === 'PUBLISHED' ? 'Lihat Live' : 'Preview Draft'}
            </Button>
            <Button
              variant="default"
              size="sm"
              radius={10}
              loading={saving}
              onClick={() => handleSaveBuilder()}
            >
              Simpan
            </Button>
            {editingPage.status !== 'PUBLISHED' && (
              <Button
                size="sm"
                radius={10}
                loading={saving}
                leftSection={<IconCheck size={15} />}
                style={{ background: 'var(--ink)', color: 'var(--lime)' }}
                onClick={() => handleSaveBuilder('PUBLISHED')}
              >
                Publish ke Publik
              </Button>
            )}
          </Group>
        </Group>

        {/* 3-Column Workspace */}
        <Box
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(230px, 260px) 1fr minmax(280px, 330px)',
            gap: 16,
            alignItems: 'start',
          }}
        >
          {/* Column 1: 16 Structured Blocks Catalog */}
          <Card p="md" radius={16} withBorder style={{ maxHeight: '76vh', overflowY: 'auto' }}>
            <Text className="mono-label" c="dimmed" mb={10} style={{ fontSize: 10 }}>
              KATALOG 16 BLOK EDITORIAL
            </Text>
            <Stack gap={6}>
              {SECTION_CATALOG.map((blk) => (
                <Box
                  key={blk.type}
                  p={10}
                  onClick={() => addSectionToCanvas(blk.type, blk.label)}
                  style={{
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    background: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <Group justify="space-between" gap={4} wrap="nowrap">
                    <Text size="xs" fw={600}>{blk.label}</Text>
                    <IconPlus size={13} color="var(--sky1)" />
                  </Group>
                  <Text size="11px" c="dimmed" mt={2}>{blk.desc}</Text>
                </Box>
              ))}
            </Stack>
          </Card>

          {/* Column 2: Canvas Section Order */}
          <Card p="md" radius={16} withBorder>
            <Text className="mono-label" c="dimmed" mb={12} style={{ fontSize: 10 }}>
              CANVAS SUSUNAN SECTION (URUTAN RENDER)
            </Text>
            {editingPage.sections.length === 0 ? (
              <Box p={32} ta="center" bg="var(--soft)" style={{ borderRadius: 14 }}>
                <Text size="sm" fw={500}>Belum ada blok section</Text>
                <Text size="xs" c="dimmed" mt={4}>
                  Klik salah satu dari 16 blok editorial di panel kiri untuk menambahkan ke halaman ini.
                </Text>
              </Box>
            ) : (
              <Stack gap={8}>
                {editingPage.sections.map((sec, idx) => {
                  const selected = idx === selectedSecIdx;
                  return (
                    <Box
                      key={sec.id || idx}
                      p={14}
                      onClick={() => setSelectedSecIdx(idx)}
                      style={{
                        borderRadius: 12,
                        border: selected ? '2px solid var(--sky1)' : '1px solid var(--line)',
                        background: selected ? '#F2F8FF' : '#fff',
                        opacity: sec.is_visible ? 1 : 0.55,
                        cursor: 'pointer',
                      }}
                    >
                      <Group justify="space-between" wrap="nowrap">
                        <Group gap={10} wrap="nowrap">
                          <Badge size="xs" color="dark" ff="monospace">0{idx + 1}</Badge>
                          <Box>
                            <Text size="sm" fw={600}>{sec.section_type}</Text>
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {sec.config_json?.heading || 'Konfigurasi default editorial'}
                            </Text>
                          </Box>
                        </Group>
                        <Group gap={4} wrap="nowrap" onClick={(e) => e.stopPropagation()}>
                          <Switch
                            size="xs"
                            checked={sec.is_visible}
                            onChange={(e) => {
                              const checked = e.currentTarget.checked;
                              setEditingPage((prev) => ({
                                ...prev,
                                sections: prev.sections.map((x, i) => (i === idx ? { ...x, is_visible: checked } : x)),
                              }));
                            }}
                          />
                          <ActionIcon size="sm" variant="subtle" disabled={idx === 0} onClick={() => moveSection(idx, -1)}>
                            <IconArrowUp size={14} />
                          </ActionIcon>
                          <ActionIcon size="sm" variant="subtle" disabled={idx === editingPage.sections.length - 1} onClick={() => moveSection(idx, 1)}>
                            <IconArrowDown size={14} />
                          </ActionIcon>
                          <ActionIcon size="sm" variant="subtle" onClick={() => duplicateSection(idx)} title="Duplikasi">
                            <IconCopy size={14} />
                          </ActionIcon>
                          <ActionIcon size="sm" variant="subtle" color="red" onClick={() => removeSection(idx)} title="Hapus">
                            <IconTrash size={14} />
                          </ActionIcon>
                        </Group>
                      </Group>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Card>

          {/* Column 3: Inspector & SEO */}
          <Card p="md" radius={16} withBorder>
            <Stack gap="sm">
              <Text className="mono-label" c="var(--sky1)" style={{ fontSize: 10 }}>
                INSPECTOR BLOK TERPILIH
              </Text>
              {selectedSection ? (
                <>
                  <Badge color="dark" radius={6} w="fit-content">{selectedSection.section_type}</Badge>
                  <TextInput
                    label="Heading / Judul Blok"
                    value={selectedSection.config_json?.heading || ''}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setEditingPage((prev) => ({
                        ...prev,
                        sections: prev.sections.map((x, i) =>
                          i === selectedSecIdx ? { ...x, config_json: { ...x.config_json, heading: val } } : x
                        ),
                      }));
                    }}
                  />
                  <Textarea
                    label="Subjudul / Isi Teks (untuk Hero & Rich Text)"
                    minRows={3}
                    value={selectedSection.config_json?.body || selectedSection.config_json?.subtitle || ''}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setEditingPage((prev) => ({
                        ...prev,
                        sections: prev.sections.map((x, i) =>
                          i === selectedSecIdx
                            ? {
                                ...x,
                                config_json: {
                                  ...x.config_json,
                                  ...(x.section_type === 'HERO_MAGAZINE' ? { subtitle: val } : { body: val }),
                                },
                              }
                            : x
                        ),
                      }));
                    }}
                  />
                </>
              ) : (
                <Text size="xs" c="dimmed">Pilih blok di canvas tengah untuk mengedit konfigurasinya.</Text>
              )}

              <Divider my={6} label="Pengaturan & SEO Halaman" />

              <TextInput
                label="Judul Halaman"
                value={editingPage.title || ''}
                onChange={(e) => {
                  const val = e.currentTarget.value;
                  setEditingPage((prev) => ({ ...prev, title: val }));
                }}
              />
              <TextInput
                label="Slug URL"
                disabled={editingPage.is_homepage}
                value={editingPage.slug || ''}
                onChange={(e) => {
                  const val = slugify(e.currentTarget.value);
                  setEditingPage((prev) => ({ ...prev, slug: val }));
                }}
              />
              <Select
                label="Status Publikasi"
                data={[
                  { value: 'DRAFT', label: 'DRAFT (Hanya Preview Token)' },
                  { value: 'PUBLISHED', label: 'PUBLISHED (Tayang Publik)' },
                  { value: 'ARCHIVED', label: 'ARCHIVED' },
                ]}
                value={editingPage.status}
                onChange={(v) => setEditingPage((prev) => ({ ...prev, status: v || 'DRAFT' }))}
              />
              <TextInput
                label="SEO Title"
                value={editingPage.seo_title || ''}
                onChange={(e) => {
                  const val = e.currentTarget.value;
                  setEditingPage((prev) => ({ ...prev, seo_title: val }));
                }}
              />
              <Textarea
                label="SEO Meta Description"
                minRows={2}
                value={editingPage.seo_description || ''}
                onChange={(e) => {
                  const val = e.currentTarget.value;
                  setEditingPage((prev) => ({ ...prev, seo_description: val }));
                }}
              />
            </Stack>
          </Card>
        </Box>
      </Stack>
    );
  }

  /* ================= PAGE LIST VIEW ================= */
  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 02 · DYNAMIC MULTI-PAGE &amp; 16 STRUCTURED BLOCKS
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Manajemen Halaman &amp; Section Builder
          </Title>
        </Box>
        <Button
          size="md"
          radius={12}
          leftSection={<IconPlus size={16} />}
          style={{ background: 'var(--ink)', color: 'var(--lime)' }}
          onClick={() => setCreateOpen(true)}
        >
          Buat Halaman Baru
        </Button>
      </Group>

      <Card p="lg" radius={18} withBorder>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Judul Halaman</Table.Th>
              <Table.Th>Slug URL</Table.Th>
              <Table.Th>Blok Section</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Aksi</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {pages.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>
                  <Group gap={8}>
                    <Text fw={600} size="sm">{p.title}</Text>
                    {p.is_homepage && <Badge size="xs" color="sky">HOMEPAGE</Badge>}
                  </Group>
                </Table.Td>
                <Table.Td ff="monospace" fz="xs">/{p.slug}</Table.Td>
                <Table.Td fz="xs">{(p.sections || []).length} blok</Table.Td>
                <Table.Td>
                  <Badge
                    size="xs"
                    color={p.status === 'PUBLISHED' ? 'teal' : p.status === 'DRAFT' ? 'yellow' : 'gray'}
                  >
                    {p.status}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <Button
                      size="xs"
                      radius={8}
                      variant="light"
                      color="sky"
                      leftSection={<IconLayoutGrid size={13} />}
                      onClick={() => {
                        setEditingPage(p);
                        setSelectedSecIdx(0);
                      }}
                    >
                      Buka Builder
                    </Button>
                    <ActionIcon
                      variant="subtle"
                      color="dark"
                      title={p.status === 'PUBLISHED' ? 'Lihat Live' : 'Preview Draft'}
                      onClick={() => handlePreviewDraft(p)}
                    >
                      <IconEye size={15} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      disabled={p.is_homepage}
                      title={p.is_homepage ? 'Homepage utama tidak bisa dihapus' : 'Hapus halaman'}
                      onClick={() => handleDeletePage(p)}
                    >
                      <IconTrash size={15} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Create New Page Modal */}
      <Modal opened={createOpen} onClose={() => setCreateOpen(false)} centered title={<Text fw={600}>Buat Halaman Dinamis Baru</Text>}>
        <Stack gap="sm">
          <TextInput
            label="Judul Halaman"
            placeholder="Contoh: Media Kit 2027"
            required
            value={newTitle}
            onChange={(e) => {
              const v = e.currentTarget.value;
              setNewTitle(v);
              setNewSlug(slugify(v));
            }}
          />
          <TextInput
            label="Slug URL (/:slug)"
            description="Slug terlarang: admin, api, login, assets, berita"
            placeholder="media-kit-2027"
            required
            value={newSlug}
            onChange={(e) => setNewSlug(slugify(e.currentTarget.value))}
          />
          <Select
            label="Template Blok Awal"
            data={[
              { value: 'info', label: 'Template Informasi / Media Kit (Rich Text + Kontak)' },
              { value: 'campaign', label: 'Template Kampanye Event (Hero + Agenda + Voting)' },
              { value: 'blank', label: 'Halaman Kosong (Susun manual di Builder)' },
            ]}
            value={newTemplate}
            onChange={(v) => setNewTemplate(v || 'info')}
          />
          <Select
            label="Status Awal"
            data={[
              { value: 'DRAFT', label: 'DRAFT (Preview dulu sebelum tayang)' },
              { value: 'PUBLISHED', label: 'PUBLISHED (Langsung tayang)' },
            ]}
            value={newStatus}
            onChange={(v) => setNewStatus(v || 'DRAFT')}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" radius={10} onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button
              radius={10}
              loading={saving}
              style={{ background: 'var(--ink)', color: 'var(--lime)' }}
              onClick={handleCreatePage}
            >
              Buat Halaman
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
