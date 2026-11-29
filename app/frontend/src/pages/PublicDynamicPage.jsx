import { Badge, Button, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useParams } from 'react-router-dom';

export function PublicDynamicPage({ pages, contestants, onVoteCast }) {
  const { slug } = useParams();
  const activeSlug = slug || 'home';
  const page = pages.find((p) => p.slug === activeSlug) || pages[0];

  const handleQuickVote = (contestant) => {
    onVoteCast(contestant.id, 10);
    notifications.show({
      title: 'Pembayaran QRIS Terkonfirmasi',
      message: `+10 suara sah ditambahkan untuk ${contestant.full_name} via Webhook PG.`,
      color: 'teal',
    });
  };

  return (
    <Stack gap="lg">
      {page.sections
        .filter((s) => s.is_visible)
        .map((sec) => {
          if (sec.section_type === 'HERO_MAGAZINE') {
            return (
              <Card key={sec.id} p="xl" radius="lg" bg="blue.7" c="white">
                <Badge color="lime" c="dark" mb="sm">Edisi Aktif · #Top N Keren</Badge>
                <Title order={1}>{sec.config_json.heading}</Title>
                <Text mt="sm" opacity={0.92} maw={640}>{sec.config_json.subtitle}</Text>
              </Card>
            );
          }

          if (sec.section_type === 'VOTE_PANEL') {
            return (
              <Stack key={sec.id} gap="md">
                <Title order={2}>🏆 Pemilihan Cover 2027 — Paid Voting</Title>
                <SimpleGrid cols={{ base: 1, sm: 3 }}>
                  {contestants.map((c) => (
                    <Card key={c.id} withBorder p="md" radius="md">
                      <Group justify="space-between" mb="xs">
                        <Badge color="blue">{c.id}</Badge>
                        <Text fw={700} size="sm">{c.total_votes.toLocaleString('id-ID')} vote</Text>
                      </Group>
                      <Title order={4}>{c.full_name}</Title>
                      <Text size="xs" c="dimmed" mb="md">{c.category} · {c.city}</Text>
                      <Button fullWidth color="blue" onClick={() => handleQuickVote(c)}>
                        Vote +10 (QRIS Demo)
                      </Button>
                    </Card>
                  ))}
                </SimpleGrid>
              </Stack>
            );
          }

          return (
            <Card key={sec.id} withBorder p="lg" radius="md">
              <Badge variant="light" color="blue" mb="xs">{sec.section_type}</Badge>
              <Title order={3}>{sec.config_json.heading || page.title}</Title>
              <Text size="sm" c="dimmed" mt="xs">
                {sec.config_json.body || `Blok terstruktur ${sec.section_type} dirender dinamis dari konfigurasi /admin.`}
              </Text>
            </Card>
          );
        })}
    </Stack>
  );
}
