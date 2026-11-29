import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCalendarEvent, IconCheck, IconPlus, IconSchool, IconTrash, IconVideo } from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';

export function AdminProgramsView({ onReloadPublic }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New Event form
  const [evDay, setEvDay] = useState('15');
  const [evMonth, setEvMonth] = useState('MAR 2027');
  const [evTitle, setEvTitle] = useState('');
  const [evLoc, setEvLoc] = useState('');

  // New Video form
  const [vidTag, setVidTag] = useState('MSTYLE TV');
  const [vidTitle, setVidTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('https://www.youtube.com/@MStyleTV');
  const [vidDur, setVidDur] = useState('03:15');

  const loadPrograms = async () => {
    try {
      const res = await adminFetch('/api/admin/programs');
      setData(res.data);
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Program', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrograms();
  }, []);

  const handleAddEvent = async () => {
    if (!evTitle.trim()) return;
    setSaving(true);
    try {
      await adminFetch('/api/admin/events', {
        method: 'POST',
        body: JSON.stringify({
          date_day: evDay,
          date_month_year: evMonth,
          title: evTitle,
          location: evLoc || 'Jakarta',
          badge_label: 'AGENDA',
        }),
      });
      setEvTitle('');
      setEvLoc('');
      await loadPrograms();
      await onReloadPublic?.();
      notifications.show({ title: 'Agenda Ditambahkan', message: 'Jadwal kegiatan berhasil disimpan.', color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await adminFetch(`/api/admin/events/${id}`, { method: 'DELETE' });
      await loadPrograms();
      await onReloadPublic?.();
      notifications.show({ title: 'Agenda Dihapus', message: 'Jadwal berhasil dihapus.', color: 'gray' });
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    }
  };

  const handleAddVideo = async () => {
    if (!vidTitle.trim() || !vidUrl.trim()) return;
    setSaving(true);
    try {
      await adminFetch('/api/admin/videos', {
        method: 'POST',
        body: JSON.stringify({
          category_tag: vidTag,
          title: vidTitle,
          video_url: vidUrl,
          duration_label: vidDur,
        }),
      });
      setVidTitle('');
      await loadPrograms();
      await onReloadPublic?.();
      notifications.show({ title: 'Video Ditambahkan', message: 'Video tampil di galeri MStyle TV.', color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (id) => {
    try {
      await adminFetch(`/api/admin/videos/${id}`, { method: 'DELETE' });
      await loadPrograms();
      await onReloadPublic?.();
      notifications.show({ title: 'Video Dihapus', message: 'Video berhasil dihapus.', color: 'gray' });
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    }
  };

  const handleSaveAcademy = async (cls) => {
    setSaving(true);
    try {
      await adminFetch(`/api/admin/academy/${cls.id}`, {
        method: 'PUT',
        body: JSON.stringify(cls),
      });
      await loadPrograms();
      await onReloadPublic?.();
      notifications.show({ title: 'Kelas Academy Disimpan', message: `${cls.tier_tag} diperbarui.`, color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) return <Skeleton height={320} radius={18} />;

  return (
    <Stack gap="lg">
      <Box>
        <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
          MODUL 05 · EVENT, GALERI VIDEO &amp; ACADEMY
        </Text>
        <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
          Manajemen Agenda, MStyle TV &amp; YAPMI Academy
        </Title>
      </Box>

      <Tabs defaultValue="events" radius={12}>
        <Tabs.List mb="md">
          <Tabs.Tab value="events" leftSection={<IconCalendarEvent size={15} />}>
            Agenda Event ({data.events.length})
          </Tabs.Tab>
          <Tabs.Tab value="videos" leftSection={<IconVideo size={15} />}>
            Galeri Video ({data.videos.length})
          </Tabs.Tab>
          <Tabs.Tab value="academy" leftSection={<IconSchool size={15} />}>
            YAPMI Academy ({data.academyClasses.length})
          </Tabs.Tab>
        </Tabs.List>

        {/* Tab 1: Events */}
        <Tabs.Panel value="events">
          <Stack gap="md">
            <Card p="lg" radius={18} withBorder>
              <Text fw={600} size="sm" mb="sm">Tambah Agenda Audisi / Liputan</Text>
              <SimpleGrid cols={{ base: 1, sm: 5 }} spacing="sm" style={{ alignItems: 'end' }}>
                <TextInput label="Tanggal" value={evDay} onChange={(e) => setEvDay(e.currentTarget.value)} />
                <TextInput label="Bulan & Tahun" value={evMonth} onChange={(e) => setEvMonth(e.currentTarget.value)} />
                <TextInput label="Judul Kegiatan" placeholder="Audisi Medan 2027" value={evTitle} onChange={(e) => setEvTitle(e.currentTarget.value)} />
                <TextInput label="Lokasi" placeholder="Medan, Sumut" value={evLoc} onChange={(e) => setEvLoc(e.currentTarget.value)} />
                <Button radius={10} loading={saving} leftSection={<IconPlus size={15} />} onClick={handleAddEvent}>
                  Tambah
                </Button>
              </SimpleGrid>
            </Card>
            <Card p="lg" radius={18} withBorder>
              <Table striped>
                <Table.Thead>
                  <Table.Tr><Table.Th>Jadwal</Table.Th><Table.Th>Judul Kegiatan</Table.Th><Table.Th>Lokasi</Table.Th><Table.Th>Hapus</Table.Th></Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.events.map((ev) => (
                    <Table.Tr key={ev.id}>
                      <Table.Td fw={600} ff="monospace" fz="xs">{ev.date_day} {ev.date_month_year}</Table.Td>
                      <Table.Td fw={500}>{ev.title}</Table.Td>
                      <Table.Td fz="xs" c="dimmed">{ev.location}</Table.Td>
                      <Table.Td>
                        <ActionIcon color="red" variant="subtle" onClick={() => handleDeleteEvent(ev.id)}>
                          <IconTrash size={15} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Card>
          </Stack>
        </Tabs.Panel>

        {/* Tab 2: Videos */}
        <Tabs.Panel value="videos">
          <Stack gap="md">
            <Card p="lg" radius={18} withBorder>
              <Text fw={600} size="sm" mb="sm">Tambah Video MStyle TV</Text>
              <SimpleGrid cols={{ base: 1, sm: 5 }} spacing="sm" style={{ alignItems: 'end' }}>
                <TextInput label="Tag Kategori" value={vidTag} onChange={(e) => setVidTag(e.currentTarget.value)} />
                <TextInput label="Judul Video" placeholder="Highlight Runway..." value={vidTitle} onChange={(e) => setVidTitle(e.currentTarget.value)} />
                <TextInput label="URL YouTube / Video" value={vidUrl} onChange={(e) => setVidUrl(e.currentTarget.value)} />
                <TextInput label="Durasi" value={vidDur} onChange={(e) => setVidDur(e.currentTarget.value)} />
                <Button radius={10} loading={saving} leftSection={<IconPlus size={15} />} onClick={handleAddVideo}>
                  Tambah
                </Button>
              </SimpleGrid>
            </Card>
            <Card p="lg" radius={18} withBorder>
              <Table striped>
                <Table.Thead>
                  <Table.Tr><Table.Th>Kategori</Table.Th><Table.Th>Judul Video</Table.Th><Table.Th>Durasi</Table.Th><Table.Th>Hapus</Table.Th></Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.videos.map((v) => (
                    <Table.Tr key={v.id}>
                      <Table.Td><Badge size="xs" color="dark">{v.category_tag}</Badge></Table.Td>
                      <Table.Td fw={500}>{v.title}</Table.Td>
                      <Table.Td ff="monospace" fz="xs">{v.duration_label}</Table.Td>
                      <Table.Td>
                        <ActionIcon color="red" variant="subtle" onClick={() => handleDeleteVideo(v.id)}>
                          <IconTrash size={15} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Card>
          </Stack>
        </Tabs.Panel>

        {/* Tab 3: YAPMI Academy */}
        <Tabs.Panel value="academy">
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {data.academyClasses.map((cls, idx) => (
              <Card key={cls.id} p="lg" radius={18} withBorder>
                <Stack gap="sm">
                  <Badge radius={6} w="fit-content" style={{ background: cls.accent_color, color: '#fff' }}>
                    {cls.tier_tag}
                  </Badge>
                  <TextInput
                    label="Judul Kelas"
                    value={cls.title}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setData((prev) => ({
                        ...prev,
                        academyClasses: prev.academyClasses.map((x, i) => (i === idx ? { ...x, title: val } : x)),
                      }));
                    }}
                  />
                  <TextInput
                    label="Jadwal & Durasi"
                    value={cls.schedule_label}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setData((prev) => ({
                        ...prev,
                        academyClasses: prev.academyClasses.map((x, i) => (i === idx ? { ...x, schedule_label: val } : x)),
                      }));
                    }}
                  />
                  <Textarea
                    label="Poin Kurikulum (1 baris per poin)"
                    minRows={3}
                    value={(cls.highlights || []).join('\n')}
                    onChange={(e) => {
                      const lines = e.currentTarget.value.split('\n').filter(Boolean);
                      setData((prev) => ({
                        ...prev,
                        academyClasses: prev.academyClasses.map((x, i) => (i === idx ? { ...x, highlights: lines } : x)),
                      }));
                    }}
                  />
                  <TextInput
                    label="Tautan Pendaftaran WhatsApp"
                    value={cls.cta_whatsapp}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setData((prev) => ({
                        ...prev,
                        academyClasses: prev.academyClasses.map((x, i) => (i === idx ? { ...x, cta_whatsapp: val } : x)),
                      }));
                    }}
                  />
                  <Button
                    radius={10}
                    loading={saving}
                    leftSection={<IconCheck size={15} />}
                    style={{ background: 'var(--ink)', color: 'var(--lime)' }}
                    onClick={() => handleSaveAcademy(cls)}
                  >
                    Simpan
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
