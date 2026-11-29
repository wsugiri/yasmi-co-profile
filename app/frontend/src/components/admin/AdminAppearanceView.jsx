import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  ColorInput,
  Divider,
  Group,
  SimpleGrid,
  Skeleton,
  Slider,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconMusic, IconPlus, IconTrash } from '@tabler/icons-react';
import { adminFetch } from '../../auth/adminSession';
import { ROLES } from '../../auth/rbac';

export function AdminAppearanceView({ adminRole, onReloadPublic }) {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch('/api/admin/appearance')
      .then((res) => setForm(res.data))
      .catch((err) => notifications.show({ title: 'Gagal Memuat', message: err.message, color: 'red' }))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !form) {
    return (
      <Stack gap="md">
        <Skeleton height={160} radius={18} />
        <Skeleton height={220} radius={18} />
      </Stack>
    );
  }

  const isSuperAdmin = adminRole === ROLES.SUPER_ADMIN;
  const music = form.music_json || {
    enabled: true,
    autoplay: true,
    audio_url: '/content/assets/lagu-itm-yapmi.mp3',
    title: 'Lagu Resmi ITM YAPMI',
    ring_label: 'MODEL · INDONESIA · YAPMI · ',
    volume: 0.45,
  };
  const tickers = form.tickers_json || [];
  const theme = form.theme_tokens_json || {};
  const contact = form.contact_json || {};

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        site_name: form.site_name,
        tagline: form.tagline,
        stamp_label: form.stamp_label,
        header_cta_label: form.header_cta_label,
        header_cta_url: form.header_cta_url,
        tickers_json: tickers,
        contact_json: contact,
        music_json: music,
      };
      if (isSuperAdmin) {
        payload.theme_tokens_json = theme;
      }
      await adminFetch('/api/admin/appearance', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      await onReloadPublic?.();
      notifications.show({
        title: 'Pengaturan Disimpan',
        message: 'Tampilan publik & pengaturan musik langsung diperbarui.',
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Gagal Menyimpan', message: err.message, color: 'red' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 01 · SITE APPEARANCE &amp; AUDIO
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Tema, Musik Publik, Ticker &amp; Identitas
          </Title>
        </Box>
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
      </Group>

      {/* 1. Floating Music Player Settings */}
      <Card p="lg" radius={18} withBorder>
        <Group justify="space-between" mb="md">
          <Group gap={10}>
            <IconMusic size={20} color="#0B6FE0" />
            <Box>
              <Title order={4}>Floating Music Disc Player (Halaman Publik)</Title>
              <Text size="xs" c="dimmed">
                Atur piringan musik di pojok kiri bawah portal publik (On/Off, Autoplay, Volume).
              </Text>
            </Box>
          </Group>
          <Badge color={music.enabled ? 'teal' : 'gray'} radius={6}>
            {music.enabled ? 'MUSIK AKTIF' : 'MUSIK NONAKTIF'}
          </Badge>
        </Group>

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Switch
            size="md"
            label="Tampilkan & Aktifkan Musik Publik"
            description="Jika dimatikan, piringan musik tidak tampil dan audio tidak berputar."
            checked={Boolean(music.enabled)}
            onChange={(e) => {
              const checked = e.currentTarget.checked;
              setForm((prev) => ({
                ...prev,
                music_json: { ...(prev.music_json || music), enabled: checked },
              }));
            }}
          />
          <Switch
            size="md"
            label="Autoplay saat pengunjung membuka website"
            description="Jika browser memblokir, otomatis mulai pada klik pertama pengunjung."
            checked={Boolean(music.autoplay)}
            disabled={!music.enabled}
            onChange={(e) => {
              const checked = e.currentTarget.checked;
              setForm((prev) => ({
                ...prev,
                music_json: { ...(prev.music_json || music), autoplay: checked },
              }));
            }}
          />
          <TextInput
            label="Judul Lagu (Tooltip)"
            value={music.title || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({
                ...prev,
                music_json: { ...(prev.music_json || music), title: val },
              }));
            }}
          />
          <TextInput
            label="Teks Melingkar Piringan"
            value={music.ring_label || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({
                ...prev,
                music_json: { ...(prev.music_json || music), ring_label: val },
              }));
            }}
          />
          <TextInput
            label="Path / URL File Audio (.mp3)"
            value={music.audio_url || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({
                ...prev,
                music_json: { ...(prev.music_json || music), audio_url: val },
              }));
            }}
          />
          <Box>
            <Text size="sm" fw={500} mb={6}>
              Volume Default: {Math.round((music.volume ?? 0.45) * 100)}%
            </Text>
            <Slider
              min={0}
              max={100}
              value={Math.round((music.volume ?? 0.45) * 100)}
              onChange={(val) =>
                setForm((prev) => ({
                  ...prev,
                  music_json: { ...music, volume: val / 100 },
                }))
              }
            />
          </Box>
        </SimpleGrid>
      </Card>

      {/* 2. Brand Identity & Header CTA */}
      <Card p="lg" radius={18} withBorder>
        <Title order={4} mb="md">Identitas Situs &amp; Tombol CTA Navbar</Title>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <TextInput
            label="Nama Website"
            value={form.site_name || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, site_name: val }));
            }}
          />
          <TextInput
            label="Tagline"
            value={form.tagline || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, tagline: val }));
            }}
          />
          <TextInput
            label="Label CTA Kanan Navbar"
            value={form.header_cta_label || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, header_cta_label: val }));
            }}
          />
          <TextInput
            label="Target URL CTA Navbar"
            value={form.header_cta_url || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, header_cta_url: val }));
            }}
          />
          <TextInput
            label="Teks Stempel Melingkar Hero"
            value={form.stamp_label || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, stamp_label: val }));
            }}
          />
          <TextInput
            label="WhatsApp Resmi Sekretariat"
            value={contact.whatsapp || ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setForm((prev) => ({ ...prev, contact_json: { ...(prev.contact_json || contact), whatsapp: val } }));
            }}
          />
        </SimpleGrid>

        <Divider my="lg" label="Palet Tema Global (Khusus SUPER_ADMIN)" />
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <ColorInput
            label="Primary Sky Blue (--sky1)"
            value={theme.sky1 || '#0B6FE0'}
            disabled={!isSuperAdmin}
            onChange={(v) => setForm((prev) => ({ ...prev, theme_tokens_json: { ...theme, sky1: v } }))}
          />
          <ColorInput
            label="Accent Acid Lime (--lime)"
            value={theme.lime || '#D8F75A'}
            disabled={!isSuperAdmin}
            onChange={(v) => setForm((prev) => ({ ...prev, theme_tokens_json: { ...theme, lime: v } }))}
          />
          <ColorInput
            label="Deep Ink (--ink)"
            value={theme.ink || '#0E0E10'}
            disabled={!isSuperAdmin}
            onChange={(v) => setForm((prev) => ({ ...prev, theme_tokens_json: { ...theme, ink: v } }))}
          />
        </SimpleGrid>
      </Card>

      {/* 3. Running Text Ticker */}
      <Card p="lg" radius={18} withBorder>
        <Group justify="space-between" mb="md">
          <Box>
            <Title order={4}>Running Text Ticker Pengumuman</Title>
            <Text size="xs" c="dimmed">Ditampilkan berjalan otomatis di bawah Hero Beranda.</Text>
          </Box>
          <Button
            size="xs"
            variant="light"
            leftSection={<IconPlus size={14} />}
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                tickers_json: [...tickers, { text: 'Pengumuman terbaru Majalah MODEL Indonesia...', is_active: true }],
              }))
            }
          >
            Tambah Baris Ticker
          </Button>
        </Group>

        <Stack gap="sm">
          {tickers.map((t, idx) => (
            <Group key={idx} align="center" wrap="nowrap">
              <Switch
                checked={t.is_active !== false}
                onChange={(e) => {
                  const next = [...tickers];
                  next[idx] = { ...next[idx], is_active: e.currentTarget.checked };
                  setForm((prev) => ({ ...prev, tickers_json: next }));
                }}
              />
              <TextInput
                style={{ flex: 1 }}
                value={t.text}
                onChange={(e) => {
                  const next = [...tickers];
                  next[idx] = { ...next[idx], text: e.currentTarget.value };
                  setForm((prev) => ({ ...prev, tickers_json: next }));
                }}
              />
              <ActionIcon
                color="red"
                variant="subtle"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    tickers_json: tickers.filter((_, i) => i !== idx),
                  }))
                }
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Group>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
}
