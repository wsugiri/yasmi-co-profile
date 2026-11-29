import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Group,
  Modal,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowUpRight,
  IconCheck,
  IconQrcode,
  IconShieldCheck,
  IconSparkles,
  IconTrophy,
} from '@tabler/icons-react';

const TAB_CATEGORIES = [
  { key: 'ALL', label: 'Semua Finalis' },
  { key: 'COVER_BOY', label: 'Cover Boy' },
  { key: 'COVER_GIRL', label: 'Cover Girl' },
  { key: 'COVER_KIDS', label: 'Cover Kids' },
];

function computeRemaining(endsAtIso) {
  const target = endsAtIso ? new Date(endsAtIso).getTime() : Date.now() + 18 * 86400 * 1000;
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export function CoverContestAndVotingSection({
  campaign,
  contestants = [],
  packages = [],
  onRefreshLeaderboard,
  onPreviewImage,
}) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [checkoutTarget, setCheckoutTarget] = useState(null);
  const [step, setStep] = useState(1);
  const [selectedQty, setSelectedQty] = useState(10);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [voterName, setVoterName] = useState('');
  const [voterWa, setVoterWa] = useState('');
  const [voterEmail, setVoterEmail] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(() => computeRemaining(campaign?.ends_at));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(computeRemaining(campaign?.ends_at));
    }, 1000);
    return () => clearInterval(timer);
  }, [campaign?.ends_at]);

  const sortedAll = useMemo(
    () => [...contestants].sort((a, b) => b.total_votes - a.total_votes),
    [contestants]
  );

  const visibleContestants = useMemo(
    () => (activeTab === 'ALL' ? sortedAll : sortedAll.filter((c) => c.category === activeTab)),
    [sortedAll, activeTab]
  );

  const maxVotes = Math.max(1, ...sortedAll.map((c) => c.total_votes));
  const totalVotesAll = sortedAll.reduce((acc, c) => acc + c.total_votes, 0);
  const alumniList = campaign?.alumni_json || [
    'Agnez Mo',
    'Nicholas Saputra',
    'Maudy Ayunda',
    'Vino G. Bastian',
    'Prilly Latuconsina',
    'Jefri Nichol',
  ];

  const unitPrice = Number(campaign?.unit_price || 5000);
  const feeBps = Number(campaign?.admin_fee_bps || 70);
  const subtotal = selectedQty * unitPrice;
  const adminFee = Math.round((subtotal * feeBps) / 10000);
  const grandTotal = subtotal + adminFee;

  const openCheckout = (contestant) => {
    setCheckoutTarget(contestant);
    setStep(1);
    setSelectedQty(10);
    setPaymentMethod('QRIS');
    setCreatedOrder(null);
  };

  const handleCreateOrder = async () => {
    if (!checkoutTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/voting/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contestant_id: checkoutTarget.id,
          voter_name: voterName,
          voter_whatsapp: voterWa,
          voter_email: voterEmail || null,
          vote_qty: selectedQty,
          payment_method: paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal membuat tagihan pembayaran');
      setCreatedOrder(json.data);
      setStep(3);
    } catch (err) {
      notifications.show({ title: 'Gagal Membuat Order', message: err.message, color: 'red' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmWebhook = async () => {
    if (!createdOrder) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/webhooks/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_code: createdOrder.order_code,
          status: 'PAID',
          pg_provider: 'MIDTRANS',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal verifikasi webhook');
      await onRefreshLeaderboard?.();
      setStep(4);
      notifications.show({
        title: 'Suara Sah Tercatat',
        message: `+${createdOrder.vote_qty} suara ditambahkan untuk ${checkoutTarget.full_name} (${createdOrder.order_code}).`,
        color: 'teal',
      });
    } catch (err) {
      notifications.show({ title: 'Verifikasi Gagal', message: err.message, color: 'red' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ed-canvas ed-hero-bg" style={{ padding: '84px 0', marginTop: 28 }}>
      <div className="ed-hero-grid-overlay" />

      <div className="ed-wrap" style={{ position: 'relative', zIndex: 2 }}>
        {/* Top Band: Cover 2027 Overview + 3 Category Cards */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing={36} style={{ alignItems: 'center' }}>
          <Box>
            <span className="eyebrow eyebrow--light">PEMILIHAN COVER 2027 · RESMI YAPMI</span>
            <h2
              style={{
                fontWeight: 500,
                fontSize: 'clamp(34px, 4.8vw, 60px)',
                lineHeight: 1.02,
                letterSpacing: '-0.045em',
                margin: '14px 0 0',
              }}
            >
              Dukung Finalis Favorit{' '}
              <span style={{ color: 'rgba(255,255,255,0.68)' }}>Menuju Sampul 2027.</span>
            </h2>
            <Text mt={18} size="md" lh={1.6} c="rgba(255,255,255,0.9)" maw={500}>
              Setiap suara tercatat permanen di database melalui Payment Gateway resmi (QRIS, Virtual Account, &amp; E-Wallet) secara idempoten dan transparan.
            </Text>
          </Box>

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={12}>
            {[
              { key: 'COVER_BOY', num: '01', name: 'Cover Boy', img: '/content/assets/vote-boy-1.jpg', elevated: false },
              { key: 'COVER_GIRL', num: '02', name: 'Cover Girl', img: '/content/assets/vote-girl-1.jpg', elevated: true },
              { key: 'COVER_KIDS', num: '03', name: 'Cover Kids', img: '/content/assets/vote-kids-1.jpg', elevated: false },
            ].map((cat) => (
              <Box
                key={cat.key}
                className="ed-card-hover"
                onClick={() => setActiveTab(cat.key)}
                style={{
                  position: 'relative',
                  minHeight: 220,
                  borderRadius: 18,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transform: cat.elevated ? 'translateY(-14px)' : undefined,
                  border: activeTab === cat.key ? '2.5px solid var(--lime)' : '1px solid rgba(255,255,255,0.3)',
                }}
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                />
                <Box
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(14,14,16,0.15) 20%, rgba(14,14,16,0.82) 100%)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text className="mono-label" c="var(--lime)" style={{ fontSize: 10 }}>
                    KATEGORI {cat.num}
                  </Text>
                  <Box>
                    <Text fw={600} fz={22} lh={1.1} c="white">
                      {cat.name}
                    </Text>
                    <Text size="xs" c="rgba(255,255,255,0.8)" mt={2}>
                      Klik untuk filter →
                    </Text>
                  </Box>
                </Box>
              </Box>
            ))}
          </SimpleGrid>
        </SimpleGrid>

        {/* Alumni Marquee */}
        <Box mt={44} className="marquee-wrap">
          <div className="marquee-track">
            {[...alumniList, ...alumniList].map((name, i) => (
              <Box
                key={`${i}-${name}`}
                px={18}
                py={8}
                style={{
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.32)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                }}
              >
                {name}
              </Box>
            ))}
          </div>
        </Box>

        {/* White Paid Voting Panel Container */}
        <Box
          mt={44}
          p={{ base: 18, sm: 30 }}
          style={{
            background: '#fff',
            color: 'var(--ink)',
            borderRadius: 24,
            boxShadow: '0 26px 60px rgba(4, 28, 72, 0.24)',
          }}
        >
          {/* Live Countdown & Status Bar */}
          <Group
            justify="space-between"
            align="center"
            p={{ base: 14, sm: 18 }}
            mb={22}
            style={{ background: 'var(--ink)', color: '#fff', borderRadius: 16 }}
            wrap="wrap"
            gap={14}
          >
            <Group gap={12}>
              <span className="live-dot" />
              <Box>
                <Text fw={600} size="sm">
                  {campaign?.subtitle || 'Paid Voting Periode Grand Final 2027 Sedang Berlangsung'}
                </Text>
                <Text size="xs" c="rgba(255,255,255,0.72)">
                  Rp {unitPrice.toLocaleString('id-ID')} / vote · Zero-Login Checkout · Pembaruan Real-Time
                </Text>
              </Box>
            </Group>
            <Group gap={8}>
              {[
                { val: countdown.days, lbl: 'Hari' },
                { val: countdown.hours, lbl: 'Jam' },
                { val: countdown.mins, lbl: 'Mnt' },
                { val: countdown.secs, lbl: 'Dtk' },
              ].map((t) => (
                <Box
                  key={t.lbl}
                  ta="center"
                  px={11}
                  py={6}
                  style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 10, minWidth: 52 }}
                >
                  <Text fw={600} fz={18} lh={1.1} ff="monospace">{t.val}</Text>
                  <Text className="mono-label" c="rgba(255,255,255,0.68)" style={{ fontSize: 9 }}>
                    {t.lbl}
                  </Text>
                </Box>
              ))}
            </Group>
          </Group>

          {/* Category Tabs */}
          <Group justify="space-between" align="center" mb={22} wrap="wrap" gap={12}>
            <Group gap={8} wrap="wrap">
              {TAB_CATEGORIES.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <Button
                    key={tab.key}
                    size="xs"
                    radius={10}
                    style={{
                      background: active ? 'var(--lime)' : 'var(--ink)',
                      color: active ? 'var(--ink)' : '#fff',
                      border: '1.5px solid var(--ink)',
                      fontWeight: 600,
                      height: 36,
                      paddingInline: 14,
                    }}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {active ? `✓ ${tab.label}` : tab.label}
                  </Button>
                );
              })}
            </Group>
            <Group gap={6} c="var(--muted)">
              <IconShieldCheck size={16} color="var(--sky1)" />
              <Text size="xs" fw={500}>
                Anti-Tampering Ledger · Suara hanya bertambah via pembayaran terkonfirmasi
              </Text>
            </Group>
          </Group>

          {/* Voting Layout: Finalists Grid + Sticky Dark Leaderboard */}
          <Box
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 20,
              alignItems: 'start',
            }}
          >
            <Box style={{ gridColumn: 'span 2' }}>
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing={16}>
                {visibleContestants.map((c) => {
                  const globalRank = sortedAll.findIndex((x) => x.id === c.id) + 1;
                  const pct = Math.round((c.total_votes / maxVotes) * 100);
                  return (
                    <Box
                      key={c.id}
                      className="ed-card-hover"
                      style={{
                        background: 'var(--soft)',
                        borderRadius: 'var(--r-card)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Box
                        p="14px 14px 0"
                        style={{ position: 'relative', cursor: 'zoom-in' }}
                        onClick={() =>
                          onPreviewImage?.({
                            title: `${c.id} — ${c.full_name}`,
                            image: c.photo || '/content/assets/vote-girl-1.jpg',
                            caption: `${c.category.replace('_', ' ')} · ${c.city}`,
                          })
                        }
                      >
                        <div className="mag mag--sm" style={{ aspectRatio: '4 / 5' }}>
                          <img
                            src={c.photo || '/content/assets/vote-girl-1.jpg'}
                            alt={c.full_name}
                            style={{ borderRadius: 12, objectPosition: 'top' }}
                          />
                        </div>
                        <Badge
                          radius={999}
                          style={{
                            position: 'absolute',
                            top: 24,
                            left: 24,
                            zIndex: 4,
                            background: globalRank === 1 ? 'var(--lime)' : '#fff',
                            color: 'var(--ink)',
                            fontFamily: 'var(--mono)',
                            fontSize: 10,
                          }}
                        >
                          #{globalRank} · {c.id}
                        </Badge>
                      </Box>

                      <Box p={16} style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                        <Box>
                          <Text fw={600} size="md" lh={1.2}>
                            {c.full_name}
                          </Text>
                          <Text size="xs" c="var(--muted)">
                            {c.category.replace('_', ' ')} · {c.city}
                          </Text>
                        </Box>

                        <Progress value={pct} size="sm" radius="xl" color="sky" bg="#E2E4E9" />

                        <Group justify="space-between" align="center" mt="auto" pt={4}>
                          <Box>
                            <Text fw={600} fz={19} lh={1} style={{ letterSpacing: '-0.03em' }}>
                              {c.total_votes.toLocaleString('id-ID')}
                            </Text>
                            <Text size="xs" c="var(--muted)">suara sah</Text>
                          </Box>

                          <button
                            type="button"
                            className="ed-cta-lime"
                            style={{ padding: '8px 14px', fontSize: 12.5 }}
                            onClick={() => openCheckout(c)}
                          >
                            <span>Vote</span>
                            <IconArrowUpRight size={14} />
                          </button>
                        </Group>
                      </Box>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Box>

            {/* Right: Sticky Dark Leaderboard */}
            <Box
              style={{
                position: 'sticky',
                top: 86,
                background: 'var(--ink)',
                color: '#fff',
                borderRadius: 'var(--r-card)',
                padding: 24,
              }}
            >
              <Group gap={8} mb={6}>
                <IconTrophy size={16} color="var(--lime)" />
                <Text className="mono-label" c="var(--lime)" style={{ fontSize: 10 }}>
                  LIVE LEADERBOARD
                </Text>
              </Group>
              <Text fw={500} fz={26} lh={1.1} mb={16} style={{ letterSpacing: '-0.03em' }}>
                Klasemen Sementara
              </Text>

              <Stack gap={0}>
                {sortedAll.slice(0, 6).map((item, idx) => (
                  <Group
                    key={item.id}
                    justify="space-between"
                    py={11}
                    style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <Group gap={10} wrap="nowrap">
                      <Text
                        className="mono-label"
                        c={idx === 0 ? 'var(--lime)' : 'rgba(255,255,255,0.55)'}
                        w={22}
                      >
                        0{idx + 1}
                      </Text>
                      <Box>
                        <Text size="sm" fw={500} lh={1.2}>
                          {item.full_name}
                        </Text>
                        <Text size="xs" c="rgba(255,255,255,0.55)">
                          {item.id} · {item.city}
                        </Text>
                      </Box>
                    </Group>
                    <Text fw={600} size="sm" c={idx === 0 ? 'var(--lime)' : '#fff'}>
                      {item.total_votes.toLocaleString('id-ID')}
                    </Text>
                  </Group>
                ))}
              </Stack>

              <Box mt={18} p={16} style={{ background: 'var(--lime)', color: 'var(--ink)', borderRadius: 14 }}>
                <Text className="mono-label" style={{ fontSize: 10 }}>
                  TOTAL SUARA MASUK
                </Text>
                <Text fw={600} fz={32} lh={1.05} mt={4} style={{ letterSpacing: '-0.04em' }}>
                  {totalVotesAll.toLocaleString('id-ID')}
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>
      </div>

      {/* 4-Step Zero-Login Paid Voting Checkout Modal (MySQL-backed) */}
      <Modal
        opened={Boolean(checkoutTarget)}
        onClose={() => setCheckoutTarget(null)}
        size="lg"
        centered
        title={
          checkoutTarget ? (
            <Group gap={8}>
              <IconSparkles size={16} color="var(--sky1)" />
              <Text fw={600} size="sm">
                Dukung {checkoutTarget.full_name} ({checkoutTarget.id})
              </Text>
            </Group>
          ) : null
        }
      >
        {checkoutTarget && (
          <Stack gap={16}>
            <SimpleGrid cols={4} spacing={6}>
              {[1, 2, 3, 4].map((s) => (
                <Box
                  key={s}
                  h={4}
                  style={{ borderRadius: 99, background: s <= step ? 'var(--ink)' : 'var(--line)' }}
                />
              ))}
            </SimpleGrid>

            {step === 1 && (
              <Stack gap={14}>
                <Text fw={600} fz={20} style={{ letterSpacing: '-0.03em' }}>
                  1. Pilih Paket Suara
                </Text>
                <SimpleGrid cols={{ base: 2, sm: 3 }} spacing={10}>
                  {packages.map((pkg) => {
                    const active = selectedQty === pkg.qty;
                    return (
                      <Box
                        key={pkg.qty}
                        p={14}
                        onClick={() => setSelectedQty(pkg.qty)}
                        style={{
                          borderRadius: 14,
                          border: active ? '2px solid var(--ink)' : '1.5px solid var(--line)',
                          background: active ? 'var(--soft)' : '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <Group justify="space-between" align="center">
                          <Text fw={600} fz={18}>{pkg.label}</Text>
                          {pkg.badge && (
                            <Badge size="xs" style={{ background: 'var(--lime)', color: 'var(--ink)' }}>
                              {pkg.badge}
                            </Badge>
                          )}
                        </Group>
                        <Text size="xs" c="dimmed" mt={4}>
                          Rp {pkg.price.toLocaleString('id-ID')}
                        </Text>
                      </Box>
                    );
                  })}
                </SimpleGrid>

                <Group justify="space-between" p={14} bg="var(--soft)" style={{ borderRadius: 14 }}>
                  <Text size="sm">Total estimasi (+biaya PG 0,7%)</Text>
                  <Text fw={600} fz={20}>Rp {grandTotal.toLocaleString('id-ID')}</Text>
                </Group>

                <Button size="md" color="dark" onClick={() => setStep(2)}>
                  Lanjut Isi Data Pendukung →
                </Button>
              </Stack>
            )}

            {step === 2 && (
              <Stack gap={12}>
                <Text fw={600} fz={20} style={{ letterSpacing: '-0.03em' }}>
                  2. Data Pendukung (Zero-Login)
                </Text>
                <TextInput
                  label="Nama Lengkap"
                  placeholder="Contoh: Budi Santoso"
                  value={voterName}
                  onChange={(e) => setVoterName(e.currentTarget.value)}
                  required
                />
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={10}>
                  <TextInput
                    label="Nomor WhatsApp"
                    placeholder="0812xxxxxxxx"
                    value={voterWa}
                    onChange={(e) => setVoterWa(e.currentTarget.value)}
                    required
                  />
                  <TextInput
                    label="Email (Bukti Vote)"
                    placeholder="nama@email.com"
                    value={voterEmail}
                    onChange={(e) => setVoterEmail(e.currentTarget.value)}
                  />
                </SimpleGrid>

                <Text size="xs" fw={600} mt={4}>Metode Pembayaran</Text>
                <SimpleGrid cols={2} spacing={10}>
                  {['QRIS', 'VIRTUAL_ACCOUNT'].map((pm) => (
                    <Button
                      key={pm}
                      variant={paymentMethod === pm ? 'filled' : 'default'}
                      color="dark"
                      onClick={() => setPaymentMethod(pm)}
                    >
                      {pm === 'QRIS' ? 'QRIS Instan (Semua E-Wallet)' : 'Virtual Account Bank'}
                    </Button>
                  ))}
                </SimpleGrid>

                <Group justify="space-between" mt={8}>
                  <Button variant="default" onClick={() => setStep(1)}>← Kembali</Button>
                  <Button
                    color="dark"
                    loading={submitting}
                    disabled={!voterName.trim() || !voterWa.trim()}
                    onClick={handleCreateOrder}
                  >
                    Buat Tagihan Pembayaran →
                  </Button>
                </Group>
              </Stack>
            )}

            {step === 3 && createdOrder && (
              <Stack gap={14} align="center" ta="center">
                <Text fw={600} fz={20} style={{ letterSpacing: '-0.03em' }}>
                  3. Selesaikan Pembayaran ({createdOrder.payment_method})
                </Text>
                <Box
                  p={20}
                  bg="var(--soft)"
                  style={{ borderRadius: 18, border: '1.5px dashed var(--line)', width: '100%' }}
                >
                  <Badge mb={8} color="dark" ff="monospace">
                    {createdOrder.order_code}
                  </Badge>
                  <Box>
                    <IconQrcode size={96} stroke={1.3} />
                  </Box>
                  <Text fw={600} fz={22} mt={8}>
                    Rp {createdOrder.total_amount.toLocaleString('id-ID')}
                  </Text>
                  <Text size="xs" c="dimmed" mt={4}>
                    {createdOrder.vote_qty} suara untuk {checkoutTarget.full_name} · Status: PENDING_PAYMENT
                  </Text>
                </Box>
                <Group w="100%" justify="space-between">
                  <Button variant="default" onClick={() => setStep(2)}>← Ubah</Button>
                  <Button
                    loading={submitting}
                    style={{ background: 'var(--lime)', color: 'var(--ink)', fontWeight: 600 }}
                    leftSection={<IconCheck size={16} />}
                    onClick={handleConfirmWebhook}
                  >
                    Simulasi Webhook PAID
                  </Button>
                </Group>
              </Stack>
            )}

            {step === 4 && createdOrder && (
              <Stack gap={14} align="center" ta="center" py={10}>
                <Box
                  w={64}
                  h={64}
                  style={{
                    borderRadius: '50%',
                    background: 'var(--lime)',
                    color: 'var(--ink)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <IconCheck size={32} />
                </Box>
                <Text fw={600} fz={22} style={{ letterSpacing: '-0.03em' }}>
                  Suara Sah Tercatat di Database!
                </Text>
                <Box w="100%" p={16} bg="var(--soft)" style={{ borderRadius: 14, textAlign: 'left' }}>
                  <Group justify="space-between" py={6} style={{ borderBottom: '1px dashed var(--line)' }}>
                    <Text size="xs" c="dimmed">Kode Transaksi</Text>
                    <Text size="xs" fw={600} ff="monospace">{createdOrder.order_code}</Text>
                  </Group>
                  <Group justify="space-between" py={6} style={{ borderBottom: '1px dashed var(--line)' }}>
                    <Text size="xs" c="dimmed">Finalis</Text>
                    <Text size="xs" fw={600}>{checkoutTarget.full_name}</Text>
                  </Group>
                  <Group justify="space-between" py={6}>
                    <Text size="xs" c="dimmed">Tambahan Suara</Text>
                    <Text size="xs" fw={600} c="teal">+{createdOrder.vote_qty} Vote Sah</Text>
                  </Group>
                </Box>
                <Button fullWidth color="dark" onClick={() => setCheckoutTarget(null)}>
                  Tutup &amp; Lihat Klasemen
                </Button>
              </Stack>
            )}
          </Stack>
        )}
      </Modal>
    </section>
  );
}
