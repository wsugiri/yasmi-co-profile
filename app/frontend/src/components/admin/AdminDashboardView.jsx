import { useEffect, useState } from 'react';
import { Badge, Box, Card, Group, SimpleGrid, Skeleton, Stack, Table, Text, Title } from '@mantine/core';
import { adminFetch } from '../../auth/adminSession';

export function AdminDashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Stack gap="md">
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} height={110} radius={16} />)}
        </SimpleGrid>
        <Skeleton height={240} radius={16} />
      </Stack>
    );
  }

  const kpis = [
    { label: 'Halaman Terbit', value: data?.published_pages ?? 0, sub: 'mst_pages (PUBLISHED)', accent: '#0B6FE0' },
    { label: 'Artikel Redaksi', value: data?.published_articles ?? 0, sub: 'trx_articles aktif', accent: '#1FC99A' },
    { label: 'Total Suara Sah', value: (data?.total_votes ?? 0).toLocaleString('id-ID'), sub: `${data?.total_contestants ?? 0} finalis aktif`, accent: '#0E0E10' },
    { label: 'Pendapatan Vote (PAID)', value: `Rp ${(data?.gross_idr ?? 0).toLocaleString('id-ID')}`, sub: `${data?.paid_orders ?? 0} transaksi lunas`, accent: '#D8F75A', darkText: true },
  ];

  return (
    <Stack gap="lg">
      <Box>
        <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
          RINGKASAN OPERASIONAL · LIVE MYSQL
        </Text>
        <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
          Dashboard Editorial &amp; Voting
        </Title>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {kpis.map((k) => (
          <Card
            key={k.label}
            p="lg"
            radius={18}
            style={{
              background: k.accent === '#D8F75A' ? '#D8F75A' : '#fff',
              border: '1px solid var(--line)',
            }}
          >
            <Text className="mono-label" c={k.darkText ? 'dark' : 'dimmed'} style={{ fontSize: 10 }}>
              {k.label}
            </Text>
            <Text fz={28} fw={600} mt={8} lh={1.1} style={{ letterSpacing: '-0.03em' }}>
              {k.value}
            </Text>
            <Text size="xs" c={k.darkText ? 'rgba(14,14,16,0.72)' : 'dimmed'} mt={6}>
              {k.sub}
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      <Card p="lg" radius={18} withBorder>
        <Group justify="space-between" mb="md">
          <Box>
            <Title order={4}>Aktivitas Audit Terbaru (`log_audit_trails`)</Title>
            <Text size="xs" c="dimmed">Rekam jejak append-only seluruh mutasi CMS &amp; Webhook PG.</Text>
          </Box>
          <Badge color="dark" radius={6}>IMMUTABLE</Badge>
        </Group>

        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Waktu</Table.Th>
              <Table.Th>Aktor</Table.Th>
              <Table.Th>Aksi</Table.Th>
              <Table.Th>Entitas</Table.Th>
              <Table.Th>Target</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {(data?.recent_audits || []).map((log) => (
              <Table.Tr key={log.id}>
                <Table.Td fz="xs">{new Date(log.created_at).toLocaleString('id-ID')}</Table.Td>
                <Table.Td fz="xs" ff="monospace">{log.actor_user_id}</Table.Td>
                <Table.Td><Badge size="xs" variant="light" color="sky">{log.action_name}</Badge></Table.Td>
                <Table.Td fz="xs" ff="monospace">{log.target_entity}</Table.Td>
                <Table.Td fz="xs" c="dimmed">{log.target_id || '-'}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}
