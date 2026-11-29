import { useState } from 'react';
import { Badge, Box, Button, Group, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowUpRight, IconAward, IconCheck, IconMail, IconMapPin, IconPhone } from '@tabler/icons-react';

const ITM_REQUIREMENTS = [
  'Warga Negara Indonesia berusia sesuai kategori resmi (Remaja/Dewasa & Mom/Kids).',
  'Memiliki minat di bidang modeling, catwalk, fotogenik, dan public speaking.',
  'Mengisi formulir pendaftaran resmi melalui panitia daerah atau Sekretariat YAPMI.',
  'Menyiapkan foto close-up dan full-body terbaru beresolusi tinggi.',
  'Bersedia mengikuti karantina & pembekalan karakter sebelum malam Grand Final.',
  'Pemegang Golden Ticket dari audisi daerah langsung melaju ke babak nasional.',
];

export function ItmAndAcademySection({
  mode = 'ALL',
  academyClasses = [],
  partners = [],
  contact = {},
  onPreviewImage,
}) {
  const [itmTab, setItmTab] = useState('pp');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const partner = partners[0] || {
    eyebrow: 'MITRA RESMI EDISI NOVEMBER 2026',
    brand_name: 'dr. Suci Skin Care',
    headline: 'Kulit Cerah & Sehat Siap Tampil di Depan Kamera.',
    description:
      'Rangkaian perawatan kulit teruji klinis bersama dr. Suci Skin Care mendukung para finalis Cover Boy, Cover Girl, dan talenta muda tampil percaya diri sepanjang karantina dan pemotretan studio.',
    image_url: '/content/assets/skincare-dr-suci.jpg',
    cta_label: 'Pasang Iklan & Sponsorship',
    cta_url: 'https://wa.me/6281288991986',
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, source_page: 'home' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal mendaftar newsletter');
      notifications.show({
        title: json.data?.already_subscribed ? 'Sudah Terdaftar' : 'Berhasil Berlangganan',
        message: json.data?.already_subscribed
          ? `${newsletterEmail} sudah terdaftar di daftar newsletter redaksi.`
          : `${newsletterEmail} tersimpan di database untuk kabar edisi terbaru & jadwal audisi.`,
        color: 'teal',
      });
      setNewsletterEmail('');
    } catch (err) {
      notifications.show({ title: 'Gagal', message: err.message, color: 'red' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. INDONESIA TOP MODEL (ITM) 2027 */}
      {(mode === 'ALL' || mode === 'ITM') && (
        <section style={{ padding: '72px 0 40px' }}>
          <div className="ed-wrap">
            <Group justify="space-between" align="flex-end" mb={28} wrap="wrap" gap={16}>
              <Box>
                <span className="eyebrow">EVENT UTAMA NASIONAL · YAPMI</span>
                <h2
                  style={{
                    fontWeight: 500,
                    fontSize: 'clamp(30px, 4vw, 50px)',
                    lineHeight: 1.04,
                    letterSpacing: '-0.045em',
                    margin: '10px 0 0',
                  }}
                >
                  Indonesia Top Model{' '}
                  <span style={{ color: 'var(--display-muted)' }}>2027.</span>
                </h2>
              </Box>
              <Group gap={8}>
                <Button
                  radius={10}
                  style={{
                    background: itmTab === 'pp' ? 'var(--lime)' : 'var(--ink)',
                    color: itmTab === 'pp' ? 'var(--ink)' : '#fff',
                    border: '1.5px solid var(--ink)',
                    fontWeight: 600,
                  }}
                  onClick={() => setItmTab('pp')}
                >
                  {itmTab === 'pp' ? '✓ Peragawan & Peragawati' : 'Peragawan & Peragawati'}
                </Button>
                <Button
                  radius={10}
                  style={{
                    background: itmTab === 'mk' ? 'var(--lime)' : 'var(--ink)',
                    color: itmTab === 'mk' ? 'var(--ink)' : '#fff',
                    border: '1.5px solid var(--ink)',
                    fontWeight: 600,
                  }}
                  onClick={() => setItmTab('mk')}
                >
                  {itmTab === 'mk' ? '✓ Mom & Kids 2027' : 'Mom & Kids 2027'}
                </Button>
              </Group>
            </Group>

            <Box
              mb={18}
              style={{ borderRadius: 'var(--r-card)', overflow: 'hidden', cursor: 'zoom-in' }}
              onClick={() =>
                onPreviewImage?.({
                  title: 'Indonesia Top Model 2027 — Banner Resmi',
                  image: '/content/assets/itm-banner-lebar.jpg',
                  caption: 'Panggung bergengsi Yayasan Pembina Model Indonesia (YAPMI).',
                })
              }
            >
              <img
                src="/content/assets/itm-banner-lebar.jpg"
                alt="Banner Indonesia Top Model 2027"
                style={{ width: '100%', display: 'block', maxHeight: 360, objectFit: 'cover' }}
              />
            </Box>

            <Box className="gt-prestige" p={{ base: 22, sm: 28 }} mb={18}>
              <Group gap={20} align="center" wrap="wrap">
                <Box
                  w={62}
                  h={62}
                  style={{
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 35% 30%, #fff4c2, #e2b23a 60%, #9a7414)',
                    color: '#1a1405',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <IconAward size={30} />
                </Box>
                <Box style={{ flex: 1, minWidth: 240 }}>
                  <Text className="mono-label" c="#f3d27a" style={{ fontSize: 10.5 }}>
                    PRESTIGE FAST-TRACK · GOLDEN TICKET ITM 2027
                  </Text>
                  <Text fw={600} fz={{ base: 20, sm: 26 }} mt={4} style={{ letterSpacing: '-0.02em' }}>
                    Jalur Kehormatan Langsung ke Grand Final Jakarta
                  </Text>
                  <Text size="sm" c="#f1e9d2" mt={6} lh={1.6}>
                    Peserta berprestasi pada audisi provinsi berhak menerima <strong style={{ color: '#ffd76a' }}>Golden Ticket Resmi YAPMI</strong> dengan pembekalan intensif catwalk, koreografi panggung, dan pemotretan editorial Majalah MODEL.
                  </Text>
                </Box>
              </Group>
            </Box>

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing={16}>
              <Box
                style={{
                  borderRadius: 'var(--r-card)',
                  overflow: 'hidden',
                  background: '#111',
                  cursor: 'zoom-in',
                }}
                onClick={() =>
                  onPreviewImage?.({
                    title: itmTab === 'pp' ? 'Poster ITM Peragawan & Peragawati 2027' : 'Poster ITM Mom & Kids 2027',
                    image: itmTab === 'pp' ? '/content/assets/itm-poster-pp-2027.jpg' : '/content/assets/itm-poster-mk-2027.jpg',
                    caption: 'Materi publikasi resmi pendaftaran ITM 2027.',
                  })
                }
              >
                <img
                  src={itmTab === 'pp' ? '/content/assets/itm-poster-pp-2027.jpg' : '/content/assets/itm-poster-mk-2027.jpg'}
                  alt="Poster ITM 2027"
                  style={{ width: '100%', height: '100%', minHeight: 380, objectFit: 'cover', display: 'block' }}
                />
              </Box>

              <Box bg="var(--soft)" p={{ base: 24, sm: 34 }} style={{ borderRadius: 'var(--r-card)' }}>
                <Text className="mono-label" c="var(--sky1)" mb={8}>
                  KETENTUAN PENDAFTARAN ({itmTab === 'pp' ? 'PERAGAWAN & PERAGAWATI' : 'MOM & KIDS'})
                </Text>
                <Text fw={500} fz={28} lh={1.12} mb={18} style={{ letterSpacing: '-0.03em' }}>
                  Syarat &amp; Alur Seleksi Resmi
                </Text>
                <Stack gap={0}>
                  {ITM_REQUIREMENTS.map((req, idx) => (
                    <Group
                      key={req}
                      align="flex-start"
                      gap={14}
                      py={12}
                      wrap="nowrap"
                      style={{ borderBottom: '1px solid var(--line)' }}
                    >
                      <Text className="mono-label" c="var(--sky1)" style={{ paddingTop: 2 }}>
                        0{idx + 1}
                      </Text>
                      <Text size="sm" lh={1.55}>
                        {req}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              </Box>
            </SimpleGrid>
          </div>
        </section>
      )}

      {/* 2. YAPMI ACADEMY CLASSES (MYSQL-DRIVEN) */}
      {(mode === 'ALL' || mode === 'ACADEMY') && academyClasses.length > 0 && (
        <section style={{ padding: '72px 0 40px' }}>
          <div className="ed-wrap">
            <Box mb={30}>
              <span className="eyebrow">PENDIDIKAN &amp; PELATIHAN TALENTA</span>
              <h2
                style={{
                  fontWeight: 500,
                  fontSize: 'clamp(28px, 3.8vw, 46px)',
                  lineHeight: 1.06,
                  letterSpacing: '-0.04em',
                  margin: '10px 0 0',
                }}
              >
                YAPMI Academy{' '}
                <span style={{ color: 'var(--display-muted)' }}>Basic &amp; Advance Class.</span>
              </h2>
            </Box>

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing={16}>
              {academyClasses.map((cls) => (
                <Box
                  key={cls.id}
                  className="ed-card-hover"
                  style={{
                    background: 'var(--soft)',
                    borderRadius: 'var(--r-card)',
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  }}
                >
                  <Box style={{ minHeight: 320, overflow: 'hidden' }}>
                    <img
                      src={cls.poster_url}
                      alt={cls.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                    />
                  </Box>
                  <Stack p={24} justify="space-between" gap={12}>
                    <Box>
                      <Badge radius={6} style={{ background: cls.accent_color, color: '#fff', fontFamily: 'var(--mono)' }}>
                        {cls.tier_tag}
                      </Badge>
                      <Text fw={600} fz={21} lh={1.2} mt={12} style={{ letterSpacing: '-0.025em' }}>
                        {cls.title}
                      </Text>
                      <Text size="xs" mt={10} p="8px 12px" bg="#fff" style={{ borderRadius: 10 }}>
                        {cls.schedule_label}
                      </Text>
                      <Stack gap={8} mt={14}>
                        {(cls.highlights || []).map((pt) => (
                          <Group key={pt} gap={8} align="flex-start" wrap="nowrap">
                            <IconCheck size={15} color={cls.accent_color} style={{ flexShrink: 0, marginTop: 2 }} />
                            <Text size="xs" lh={1.5}>{pt}</Text>
                          </Group>
                        ))}
                      </Stack>
                    </Box>

                    <Button
                      component="a"
                      href={cls.cta_whatsapp}
                      target="_blank"
                      radius={12}
                      color="dark"
                      rightSection={<IconArrowUpRight size={15} />}
                    >
                      Daftar via WhatsApp
                    </Button>
                  </Stack>
                </Box>
              ))}
            </SimpleGrid>
          </div>
        </section>
      )}

      {/* 3. MITRA PROMO & KONTAK NEWSLETTER (MYSQL-DRIVEN) */}
      {mode === 'ALL' && (
        <section style={{ padding: '48px 0 12px' }}>
          <div className="ed-wrap">
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing={16} mb={20}>
              <Box style={{ borderRadius: 'var(--r-card)', overflow: 'hidden', minHeight: 360 }}>
                <img
                  src={partner.image_url}
                  alt={partner.brand_name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </Box>
              <Stack bg="var(--soft)" p={{ base: 24, sm: 38 }} justify="center" gap={16} style={{ borderRadius: 'var(--r-card)' }}>
                <span className="eyebrow">{partner.eyebrow}</span>
                <Text fw={500} fz={{ base: 26, sm: 38 }} lh={1.08} style={{ letterSpacing: '-0.04em' }}>
                  {partner.headline}
                </Text>
                <Text size="sm" c="var(--muted)" lh={1.65}>
                  {partner.description}
                </Text>
                <Group gap={10}>
                  <Button
                    component="a"
                    href={partner.cta_url}
                    target="_blank"
                    color="dark"
                    radius={12}
                    rightSection={<IconArrowUpRight size={15} />}
                  >
                    {partner.cta_label}
                  </Button>
                </Group>
              </Stack>
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing={16}>
              <Box bg="var(--soft)" p={{ base: 24, sm: 34 }} style={{ borderRadius: 'var(--r-card)' }}>
                <Text fw={500} fz={30} lh={1.1} mb={18} style={{ letterSpacing: '-0.04em' }}>
                  Hubungi Redaksi &amp; Sekretariat YAPMI
                </Text>
                <Stack gap={14}>
                  <Group gap={12} align="flex-start" wrap="nowrap">
                    <IconMapPin size={18} color="var(--sky1)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <Text size="sm" lh={1.55}>
                      {contact.address || 'Jl. Pemuda Rawamangun, Jakarta Timur — Sekretariat Nasional YAPMI'}
                    </Text>
                  </Group>
                  <Group gap={12} wrap="nowrap">
                    <IconPhone size={18} color="var(--sky1)" />
                    <Text size="sm" fw={500}>WhatsApp Resmi: {contact.whatsapp || '0812-8899-1986'}</Text>
                  </Group>
                  <Group gap={12} wrap="nowrap">
                    <IconMail size={18} color="var(--sky1)" />
                    <Text size="sm" fw={500}>{contact.email || 'redaksi@majalahmodel.id'}</Text>
                  </Group>
                </Stack>
              </Box>

              <Box
                p={{ base: 24, sm: 34 }}
                style={{ background: 'var(--ink)', color: '#fff', borderRadius: 'var(--r-card)' }}
              >
                <Text className="mono-label" c="var(--lime)" mb={8} style={{ fontSize: 10 }}>
                  NEWSLETTER REDAKSI
                </Text>
                <Text fw={500} fz={30} lh={1.1} style={{ letterSpacing: '-0.04em' }}>
                  Dapatkan Info Audisi &amp; Edisi Baru Lebih Awal.
                </Text>
                <Text size="sm" c="rgba(255,255,255,0.74)" mt={10} lh={1.6}>
                  Kirimkan email Anda untuk menerima jadwal audisi provinsi, pembukaan voting, dan ringkasan editorial bulanan.
                </Text>
                <form onSubmit={handleSubscribe}>
                  <Group mt={20} gap={8} wrap="nowrap">
                    <TextInput
                      type="email"
                      required
                      placeholder="nama@email.com"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.currentTarget.value)}
                      style={{ flex: 1 }}
                      radius={12}
                      styles={{
                        input: {
                          background: '#1B1C1F',
                          color: '#fff',
                          borderColor: 'rgba(255,255,255,0.16)',
                        },
                      }}
                    />
                    <Button
                      type="submit"
                      loading={submitting}
                      style={{ background: 'var(--lime)', color: 'var(--ink)', fontWeight: 600, height: 38 }}
                    >
                      Daftar
                    </Button>
                  </Group>
                </form>
              </Box>
            </SimpleGrid>
          </div>
        </section>
      )}
    </>
  );
}
