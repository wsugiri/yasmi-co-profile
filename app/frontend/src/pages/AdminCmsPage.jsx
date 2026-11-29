import { useEffect, useState } from 'react';
import { Badge, Box, Card, Skeleton, Stack, Table, Text, Title } from '@mantine/core';
import { useLocation } from 'react-router-dom';
import { adminFetch } from '../auth/adminSession';
import { AdminDashboardView } from '../components/admin/AdminDashboardView';
import { AdminAppearanceView } from '../components/admin/AdminAppearanceView';
import { AdminMenuManagerView } from '../components/admin/AdminMenuManagerView';
import { AdminArticlesView } from '../components/admin/AdminArticlesView';

function AdminVoteOrdersView() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/voting/orders')
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton height={260} radius={18} />;

  return (
    <Stack gap="lg">
      <Box>
        <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
          MODUL 04 · PAID VOTING LEDGER (MYSQL)
        </Text>
        <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
          Transaksi Vote &amp; Rekonsiliasi PG
        </Title>
      </Box>
      <Card p="lg" radius={18} withBorder>
        {orders.length === 0 ? (
          <Text size="sm" c="dimmed">
            Belum ada transaksi vote baru di `trx_vote_orders`. Coba lakukan simulasi checkout di portal publik `/vote`.
          </Text>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Kode Order</Table.Th>
                <Table.Th>Finalis</Table.Th>
                <Table.Th>Pendukung</Table.Th>
                <Table.Th>Qty</Table.Th>
                <Table.Th>Total (IDR)</Table.Th>
                <Table.Th>Metode</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {orders.map((o) => (
                <Table.Tr key={o.id}>
                  <Table.Td ff="monospace" fz="xs">{o.order_code}</Table.Td>
                  <Table.Td fw={600}>{o.contestant_name || o.contestant_id}</Table.Td>
                  <Table.Td fz="xs">{o.voter_name} ({o.voter_whatsapp})</Table.Td>
                  <Table.Td fw={600}>+{o.vote_qty}</Table.Td>
                  <Table.Td>Rp {Number(o.total_amount).toLocaleString('id-ID')}</Table.Td>
                  <Table.Td fz="xs">{o.payment_method}</Table.Td>
                  <Table.Td>
                    <Badge color={o.status === 'PAID' ? 'teal' : 'yellow'} size="xs">
                      {o.status}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </Stack>
  );
}

function AdminAuditLogsView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/audit-logs')
      .then((res) => setLogs(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton height={260} radius={18} />;

  return (
    <Stack gap="lg">
      <Box>
        <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
          MODUL 06 · APPEND-ONLY SECURITY TRAIL
        </Text>
        <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
          Immutable Audit Log (`log_audit_trails`)
        </Title>
      </Box>
      <Card p="lg" radius={18} withBorder>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Waktu</Table.Th>
              <Table.Th>Aktor</Table.Th>
              <Table.Th>Aksi</Table.Th>
              <Table.Th>Entitas</Table.Th>
              <Table.Th>Target ID</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {logs.map((l) => (
              <Table.Tr key={l.id}>
                <Table.Td fz="xs">{new Date(l.created_at).toLocaleString('id-ID')}</Table.Td>
                <Table.Td ff="monospace" fz="xs">{l.actor_user_id}</Table.Td>
                <Table.Td><Badge size="xs" color="sky" variant="light">{l.action_name}</Badge></Table.Td>
                <Table.Td ff="monospace" fz="xs">{l.target_entity}</Table.Td>
                <Table.Td fz="xs" c="dimmed">{l.target_id || '-'}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}

export function AdminCmsPage({ adminRole, portalData, onReloadPublic }) {
  const location = useLocation();
  const path = location.pathname;

  if (path.includes('/admin/appearance')) {
    return <AdminAppearanceView adminRole={adminRole} onReloadPublic={onReloadPublic} />;
  }

  if (path.includes('/admin/menus')) {
    return <AdminMenuManagerView adminRole={adminRole} onReloadPublic={onReloadPublic} />;
  }

  if (path.includes('/admin/voting/orders')) {
    return <AdminVoteOrdersView />;
  }

  if (path.includes('/admin/audit-logs')) {
    return <AdminAuditLogsView />;
  }

  if (path.includes('/admin/pages')) {
    return (
      <Stack gap="lg">
        <Box>
          <Text className="mono-label" c="dimmed" style={{ fontSize: 10 }}>
            MODUL 02 · DYNAMIC MULTI-PAGE &amp; SECTION BUILDER
          </Text>
          <Title order={2} mt={4} style={{ letterSpacing: '-0.03em' }}>
            Daftar Halaman Publik (`mst_pages`)
          </Title>
        </Box>
        <Card p="lg" radius={18} withBorder>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Judul Halaman</Table.Th>
                <Table.Th>Slug</Table.Th>
                <Table.Th>Blok Section</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {(portalData?.pages || []).map((p) => (
                <Table.Tr key={p.id}>
                  <Table.Td fw={600}>{p.title}</Table.Td>
                  <Table.Td ff="monospace" fz="xs">/{p.slug}</Table.Td>
                  <Table.Td>{(p.sections || []).length} blok terstruktur</Table.Td>
                  <Table.Td><Badge color="teal" size="xs">{p.status}</Badge></Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      </Stack>
    );
  }

  if (path.includes('/admin/articles')) {
    return <AdminArticlesView onReloadPublic={onReloadPublic} />;
  }

  return <AdminDashboardView />;
}
