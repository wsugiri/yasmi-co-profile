import { useEffect, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Switch,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconDownload, IconMail, IconSpeakerphone } from '@tabler/icons-react';
import { adminFetch, getAdminSession } from '../../auth/adminSession';

export function AdminSponsorshipView({ onReloadPublic }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const res = await adminFetch('/api/admin/sponsorship');
      setData(res.data);
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Data', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSavePartner = async (partner) => {
    setSaving(true);
    try {
      await adminFetch(`/api/admin/partners/${partner.id}`, {
        method: 'PUT',
        body: JSON.stringify(partner),
      });
      await loadData();
      await onReloadPublic?.();
      notifications.show({ title: 'Mitra Edisi Disimpan', message: `${partner.brand_name} diperbarui.`, color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleExportNewsletter = async () => {
    try {
      const session = getAdminSession();
      const res = await fetch('/api/admin/newsletter/export.csv', {
        headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {},
      });
      if (!res.ok) throw new Error('Gagal mengunduh CSV');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notifications.show({ title: 'CSV Diunduh', message: 'Daftar pelanggan newsletter berhasil diekspor.', color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Ekspor Gagal', message: err.message, color: 'red' });
    }
  };

  if (loading || !data) return <Skeleton height={300} radius={18} />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 06 · SPONSORSHIP &amp; NEWSLETTER
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Mitra Edisi &amp; Pelanggan Newsletter
          </Title>
        </Box>
        <Button
          variant="default"
          radius={12}
          leftSection={<IconDownload size={15} />}
          onClick={handleExportNewsletter}
        >
          Ekspor CSV Newsletter
        </Button>
      </Group>

      <Tabs defaultValue="partners" radius={12}>
        <Tabs.List mb="md">
          <Tabs.Tab value="partners" leftSection={<IconSpeakerphone size={15} />}>
            Slot Mitra Edisi ({data.partners.length})
          </Tabs.Tab>
          <Tabs.Tab value="newsletter" leftSection={<IconMail size={15} />}>
            Pelanggan Newsletter ({data.subscribers.length})
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="partners">
          <Stack gap="md">
            {data.partners.map((ptn, idx) => (
              <Card key={ptn.id} p="lg" radius={18} withBorder>
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Badge color={ptn.is_active ? 'teal' : 'gray'}>{ptn.is_active ? 'TAYANG' : 'NONAKTIF'}</Badge>
                    <Switch
                      label="Aktif di Portal Publik"
                      checked={Boolean(ptn.is_active)}
                      onChange={(e) => {
                        const checked = e.currentTarget.checked;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, is_active: checked } : x)),
                        }));
                      }}
                    />
                  </Group>
                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                    <TextInput
                      label="Nama Brand Mitra"
                      value={ptn.brand_name}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, brand_name: val } : x)),
                        }));
                      }}
                    />
                    <TextInput
                      label="Eyebrow Label"
                      value={ptn.eyebrow}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, eyebrow: val } : x)),
                        }));
                      }}
                    />
                  </SimpleGrid>
                  <TextInput
                    label="Headline Promo"
                    value={ptn.headline}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setData((prev) => ({
                        ...prev,
                        partners: prev.partners.map((x, i) => (i === idx ? { ...x, headline: val } : x)),
                      }));
                    }}
                  />
                  <Textarea
                    label="Deskripsi"
                    minRows={3}
                    value={ptn.description}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setData((prev) => ({
                        ...prev,
                        partners: prev.partners.map((x, i) => (i === idx ? { ...x, description: val } : x)),
                      }));
                    }}
                  />
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
                    <TextInput
                      label="Path / URL Gambar"
                      value={ptn.image_url}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, image_url: val } : x)),
                        }));
                      }}
                    />
                    <TextInput
                      label="Label Tombol CTA"
                      value={ptn.cta_label}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, cta_label: val } : x)),
                        }));
                      }}
                    />
                    <TextInput
                      label="URL CTA"
                      value={ptn.cta_url}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setData((prev) => ({
                          ...prev,
                          partners: prev.partners.map((x, i) => (i === idx ? { ...x, cta_url: val } : x)),
                        }));
                      }}
                    />
                  </SimpleGrid>
                  <Group justify="flex-end">
                    <Button
                      radius={10}
                      loading={saving}
                      leftSection={<IconCheck size={15} />}
                      style={{ background: 'var(--ink)', color: 'var(--lime)' }}
                      onClick={() => handleSavePartner(ptn)}
                    >
                      Simpan
                    </Button>
                  </Group>
                </Stack>
              </Card>
            ))}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="newsletter">
          <Card p="lg" radius={18} withBorder>
            {data.subscribers.length === 0 ? (
              <Text size="sm" c="dimmed">Belum ada pelanggan newsletter terdaftar.</Text>
            ) : (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr><Table.Th>Email</Table.Th><Table.Th>Sumber Halaman</Table.Th><Table.Th>Tanggal Daftar</Table.Th></Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data.subscribers.map((sub) => (
                    <Table.Tr key={sub.id}>
                      <Table.Td fw={500}>{sub.email}</Table.Td>
                      <Table.Td fz="xs" ff="monospace">/{sub.source_page}</Table.Td>
                      <Table.Td fz="xs" c="dimmed">{new Date(sub.subscribed_at).toLocaleString('id-ID')}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Card>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
