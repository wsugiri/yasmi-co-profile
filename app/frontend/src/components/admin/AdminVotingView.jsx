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
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconCheck,
  IconDownload,
  IconEdit,
  IconPlus,
  IconSettings,
  IconShieldLock,
  IconTrophy,
  IconReceipt2,
} from '@tabler/icons-react';
import { adminFetch, getAdminSession } from '../../auth/adminSession';

const PHOTO_PRESETS = [
  { value: '/content/assets/vote-boy-1.jpg', label: 'Finalis Cover Boy 1' },
  { value: '/content/assets/vote-boy-2.jpg', label: 'Finalis Cover Boy 2' },
  { value: '/content/assets/vote-girl-1.jpg', label: 'Finalis Cover Girl 1' },
  { value: '/content/assets/vote-girl-2.jpg', label: 'Finalis Cover Girl 2' },
  { value: '/content/assets/vote-kids-1.jpg', label: 'Finalis Cover Kids 1' },
  { value: '/content/assets/sorotan-juara-cover-girl.jpg', label: 'Sorotan Finalis' },
];

const EMPTY_CONTESTANT = {
  isEdit: false,
  id: '',
  category: 'COVER_GIRL',
  full_name: '',
  city: '',
  age_label: '',
  photo_url: '/content/assets/vote-girl-1.jpg',
  is_active: true,
};

export function AdminVotingView({ onReloadPublic }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [saving, setSaving] = useState(false);

  // Campaign form state
  const [campForm, setCampForm] = useState(null);

  // Contestant modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [cForm, setCForm] = useState(EMPTY_CONTESTANT);

  const loadOverview = async () => {
    try {
      const res = await adminFetch('/api/admin/voting/overview');
      setOverview(res.data);
      if (res.data?.campaign) {
        const c = res.data.campaign;
        setCampForm({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle || '',
          unit_price: Number(c.unit_price || 5000),
          ends_at: c.ends_at ? new Date(c.ends_at).toISOString().slice(0, 16) : '2027-01-31T23:59',
          status: c.status || 'OPEN',
        });
      }
    } catch (err) {
      notifications.show({ title: 'Gagal Memuat Data Voting', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleExportCsv = async () => {
    try {
      const session = getAdminSession();
      const res = await fetch('/api/admin/voting/orders/export.csv', {
        headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {},
      });
      if (!res.ok) throw new Error('Gagal mengunduh CSV rekonsiliasi');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rekonsiliasi-vote-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notifications.show({
        title: 'CSV Rekonsiliasi Diunduh',
        message: 'Laporan transaksi vote berhasil diekspor.',
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Ekspor Gagal', message: err.message, color: 'red' });
    }
  };

  const handleSaveCampaign = async () => {
    if (!campForm) return;
    setSaving(true);
    try {
      await adminFetch('/api/admin/voting/campaign', {
        method: 'PUT',
        body: JSON.stringify(campForm),
      });
      await loadOverview();
      await onReloadPublic?.();
      notifications.show({ title: 'Pengaturan Kampanye Disimpan', message: 'Status & harga vote diperbarui.', color: 'teal' });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContestant = async () => {
    if (!cForm.id.trim() || !cForm.full_name.trim() || !cForm.city.trim()) {
      notifications.show({ title: 'Data Belum Lengkap', message: 'Kode finalis, nama, dan kota wajib diisi.', color: 'red' });
      return;
    }
    setSaving(true);
    try {
      if (cForm.isEdit) {
        await adminFetch(`/api/admin/voting/contestants/${cForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(cForm),
        });
      } else {
        await adminFetch('/api/admin/voting/contestants', {
          method: 'POST',
          body: JSON.stringify({ ...cForm, campaign_id: overview?.campaign?.id || 'camp_2027' }),
        });
      }
      setModalOpen(false);
      await loadOverview();
      await onReloadPublic?.();
      notifications.show({
        title: cForm.isEdit ? 'Finalis Diperbarui' : 'Finalis Ditambahkan',
        message: `${cForm.full_name} (${cForm.id}) berhasil disimpan.`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan Finalis', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !overview) {
    return (
      <Stack gap="md">
        <SimpleGrid cols={{ base: 1, sm: 4 }}>
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} height={96} radius={16} />)}
        </SimpleGrid>
        <Skeleton height={300} radius={18} />
      </Stack>
    );
  }

  const { summary, contestants = [], orders = [] } = overview;
  const filteredOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 04 · PAID VOTING &amp; REKONSILIASI KEUANGAN
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Konsol Voting Finalis &amp; Transaksi PG
          </Title>
        </Box>
        <Group gap={8}>
          <Button
            variant="default"
            radius={12}
            leftSection={<IconDownload size={15} />}
            onClick={handleExportCsv}
          >
            Ekspor CSV Rekonsiliasi
          </Button>
          <Button
            radius={12}
            leftSection={<IconPlus size={15} />}
            style={{ background: 'var(--ink)', color: 'var(--lime)' }}
            onClick={() => {
              setCForm(EMPTY_CONTESTANT);
              setModalOpen(true);
            }}
          >
            Tambah Finalis
          </Button>
        </Group>
      </Group>

      {/* Finance KPI Strip */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        <Card p="md" radius={16} withBorder>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>TOTAL SUARA SAH</Text>
          <Text fz={26} fw={600} mt={6}>{summary.total_votes.toLocaleString('id-ID')}</Text>
          <Text size="xs" c="dimmed">{contestants.length} finalis terdaftar</Text>
        </Card>
        <Card p="md" radius={16} style={{ background: 'var(--lime)', border: '1px solid var(--line)' }}>
          <Text className="mono-label" c="dark" style={{ fontSize: 10 }}>PENDAPATAN BRUTO (PAID)</Text>
          <Text fz={26} fw={600} mt={6}>Rp {summary.gross_idr.toLocaleString('id-ID')}</Text>
          <Text size="xs" c="rgba(14,14,16,0.72)">{summary.paid_orders} transaksi lunas</Text>
        </Card>
        <Card p="md" radius={16} withBorder>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>ESTIMASI NETTO YAPMI</Text>
          <Text fz={26} fw={600} mt={6}>Rp {summary.net_idr.toLocaleString('id-ID')}</Text>
          <Text size="xs" c="dimmed">Biaya PG: Rp {summary.admin_fee_idr.toLocaleString('id-ID')}</Text>
        </Card>
        <Card p="md" radius={16} withBorder>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>MENUNGGU PEMBAYARAN</Text>
          <Text fz={26} fw={600} mt={6}>{summary.pending_orders}</Text>
          <Text size="xs" c="dimmed">Order berstatus PENDING_PAYMENT</Text>
        </Card>
      </SimpleGrid>

      <Tabs defaultValue="orders" radius={12}>
        <Tabs.List mb="md">
          <Tabs.Tab value="orders" leftSection={<IconReceipt2 size={15} />}>
            Transaksi &amp; Rekonsiliasi ({orders.length})
          </Tabs.Tab>
          <Tabs.Tab value="contestants" leftSection={<IconTrophy size={15} />}>
            Daftar Finalis ({contestants.length})
          </Tabs.Tab>
          <Tabs.Tab value="campaign" leftSection={<IconSettings size={15} />}>
            Pengaturan Periode
          </Tabs.Tab>
        </Tabs.List>

        {/* Tab 1: Orders */}
        <Tabs.Panel value="orders">
          <Card p="lg" radius={18} withBorder>
            <Group justify="space-between" mb="md" wrap="wrap">
              <Group gap={6}>
                {['ALL', 'PAID', 'PENDING_PAYMENT'].map((st) => (
                  <Button
                    key={st}
                    size="xs"
                    radius={8}
                    variant={statusFilter === st ? 'filled' : 'default'}
                    color="dark"
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'ALL' ? 'Semua' : st}
                  </Button>
                ))}
              </Group>
              <Group gap={6} c="dimmed">
                <IconShieldLock size={15} />
                <Text size="xs">Suara hanya masuk melalui verifikasi webhook PG idempoten</Text>
              </Group>
            </Group>

            {filteredOrders.length === 0 ? (
              <Text size="sm" c="dimmed">Belum ada transaksi pada filter ini.</Text>
            ) : (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Kode Order</Table.Th>
                    <Table.Th>Finalis</Table.Th>
                    <Table.Th>Pendukung</Table.Th>
                    <Table.Th>Qty</Table.Th>
                    <Table.Th>Total</Table.Th>
                    <Table.Th>Metode</Table.Th>
                    <Table.Th>Status</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredOrders.map((o) => (
                    <Table.Tr key={o.id}>
                      <Table.Td ff="monospace" fz="xs">{o.order_code}</Table.Td>
                      <Table.Td fw={600}>{o.contestant_name || o.contestant_id}</Table.Td>
                      <Table.Td fz="xs">{o.voter_name} ({o.voter_whatsapp})</Table.Td>
                      <Table.Td fw={600}>+{o.vote_qty}</Table.Td>
                      <Table.Td>Rp {Number(o.total_amount).toLocaleString('id-ID')}</Table.Td>
                      <Table.Td fz="xs">{o.payment_method}</Table.Td>
                      <Table.Td>
                        <Badge size="xs" color={o.status === 'PAID' ? 'teal' : 'yellow'}>
                          {o.status}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Card>
        </Tabs.Panel>

        {/* Tab 2: Contestants */}
        <Tabs.Panel value="contestants">
          <Card p="lg" radius={18} withBorder>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Finalis</Table.Th>
                  <Table.Th>Kategori</Table.Th>
                  <Table.Th>Asal Kota</Table.Th>
                  <Table.Th>Suara Sah (Anti-Tampering)</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Edit</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {contestants.map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>
                      <Group gap={10} wrap="nowrap">
                        <img
                          src={c.photo_url}
                          alt={c.full_name}
                          style={{ width: 40, height: 50, borderRadius: 8, objectFit: 'cover', objectPosition: 'top' }}
                        />
                        <Box>
                          <Text fw={600} size="sm">{c.full_name}</Text>
                          <Text size="xs" ff="monospace" c="dimmed">{c.id} {c.age_label ? `· ${c.age_label}` : ''}</Text>
                        </Box>
                      </Group>
                    </Table.Td>
                    <Table.Td><Badge size="xs" color="dark" variant="light">{c.category.replace('_', ' ')}</Badge></Table.Td>
                    <Table.Td fz="xs">{c.city}</Table.Td>
                    <Table.Td>
                      <Group gap={6}>
                        <Text fw={700} size="sm">{Number(c.total_votes).toLocaleString('id-ID')}</Text>
                        <Badge size="xs" variant="outline" color="gray">Terkunci</Badge>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge size="xs" color={c.is_active ? 'teal' : 'gray'}>
                        {c.is_active ? 'AKTIF' : 'NONAKTIF'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <ActionIcon
                        variant="light"
                        color="sky"
                        onClick={() => {
                          setCForm({
                            isEdit: true,
                            id: c.id,
                            category: c.category,
                            full_name: c.full_name,
                            city: c.city,
                            age_label: c.age_label || '',
                            photo_url: c.photo_url,
                            is_active: c.is_active,
                          });
                          setModalOpen(true);
                        }}
                      >
                        <IconEdit size={15} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>

        {/* Tab 3: Campaign Settings */}
        <Tabs.Panel value="campaign">
          {campForm && (
            <Card p="lg" radius={18} withBorder>
              <Stack gap="md">
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  <TextInput
                    label="Judul Periode Pemilihan"
                    value={campForm.title}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setCampForm((prev) => ({ ...prev, title: val }));
                    }}
                  />
                  <TextInput
                    label="Subjudul Banner Status"
                    value={campForm.subtitle}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setCampForm((prev) => ({ ...prev, subtitle: val }));
                    }}
                  />
                  <NumberInput
                    label="Harga Per 1 Vote (IDR)"
                    min={1000}
                    step={1000}
                    value={campForm.unit_price}
                    onChange={(val) => setCampForm((prev) => ({ ...prev, unit_price: Number(val || 5000) }))}
                  />
                  <Select
                    label="Status Voting"
                    data={[
                      { value: 'OPEN', label: 'OPEN (Dibuka untuk Publik)' },
                      { value: 'CLOSED', label: 'CLOSED (Voting Ditutup)' },
                      { value: 'DRAFT', label: 'DRAFT' },
                    ]}
                    value={campForm.status}
                    onChange={(v) => setCampForm((prev) => ({ ...prev, status: v || 'OPEN' }))}
                  />
                  <TextInput
                    type="datetime-local"
                    label="Batas Akhir Countdown Voting"
                    value={campForm.ends_at}
                    onChange={(e) => {
                      const val = e.currentTarget.value;
                      setCampForm((prev) => ({ ...prev, ends_at: val }));
                    }}
                  />
                </SimpleGrid>
                <Group justify="flex-end">
                  <Button
                    radius={12}
                    loading={saving}
                    leftSection={<IconCheck size={16} />}
                    style={{ background: 'var(--ink)', color: 'var(--lime)' }}
                    onClick={handleSaveCampaign}
                  >
                    Simpan
                  </Button>
                </Group>
              </Stack>
            </Card>
          )}
        </Tabs.Panel>
      </Tabs>

      {/* Add / Edit Contestant Modal */}
      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        centered
        size="md"
        title={<Text fw={600}>{cForm.isEdit ? `Edit Finalis ${cForm.id}` : 'Tambah Finalis Baru'}</Text>}
      >
        <Stack gap="sm">
          <SimpleGrid cols={2} spacing="sm">
            <TextInput
              label="Kode Finalis"
              placeholder="Contoh: CB-03"
              disabled={cForm.isEdit}
              required
              value={cForm.id}
              onChange={(e) => {
                const val = e.currentTarget.value.toUpperCase();
                setCForm((prev) => ({ ...prev, id: val }));
              }}
            />
            <Select
              label="Kategori"
              data={[
                { value: 'COVER_BOY', label: 'Cover Boy' },
                { value: 'COVER_GIRL', label: 'Cover Girl' },
                { value: 'COVER_KIDS', label: 'Cover Kids' },
              ]}
              value={cForm.category}
              onChange={(v) => setCForm((prev) => ({ ...prev, category: v || 'COVER_GIRL' }))}
            />
          </SimpleGrid>
          <TextInput
            label="Nama Lengkap Finalis"
            required
            value={cForm.full_name}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setCForm((prev) => ({ ...prev, full_name: val }));
            }}
          />
          <SimpleGrid cols={2} spacing="sm">
            <TextInput
              label="Asal Kota / Provinsi"
              required
              value={cForm.city}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setCForm((prev) => ({ ...prev, city: val }));
              }}
            />
            <TextInput
              label="Usia"
              placeholder="Contoh: 18 Thn"
              value={cForm.age_label}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setCForm((prev) => ({ ...prev, age_label: val }));
              }}
            />
          </SimpleGrid>
          <Select
            label="Preset Foto Finalis"
            data={PHOTO_PRESETS}
            value={PHOTO_PRESETS.some((p) => p.value === cForm.photo_url) ? cForm.photo_url : null}
            onChange={(v) => v && setCForm((prev) => ({ ...prev, photo_url: v }))}
          />
          <TextInput
            label="URL / Path Foto Poster"
            value={cForm.photo_url}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setCForm((prev) => ({ ...prev, photo_url: val }));
            }}
          />
          {cForm.isEdit && (
            <Switch
              label="Tampilkan Finalis di Portal Voting"
              checked={Boolean(cForm.is_active)}
              onChange={(e) => {
                const checked = e.currentTarget.checked;
                setCForm((prev) => ({ ...prev, is_active: checked }));
              }}
            />
          )}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" radius={10} onClick={() => setModalOpen(false)}>Batal</Button>
            <Button
              radius={10}
              loading={saving}
              leftSection={<IconCheck size={15} />}
              style={{ background: 'var(--ink)', color: 'var(--lime)' }}
              onClick={handleSaveContestant}
            >
              Simpan
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
