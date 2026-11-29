import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconLock, IconShieldCheck } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { ROLES } from '../auth/rbac';
import { saveAdminSession } from '../auth/adminSession';

const DEMO_ACCOUNTS = [
  { label: 'SUPER_ADMIN', email: 'superadmin@majalahmodel.id', pass: 'AdminModel2026!', desc: 'Full CMS & Menu' },
  { label: 'EDITOR_REDAKSI', email: 'redaksi@majalahmodel.id', pass: 'AdminModel2026!', desc: 'Konten & Ticker' },
  { label: 'EVENT_FINANCE', email: 'finance@majalahmodel.id', pass: 'AdminModel2026!', desc: 'Vote & Audit' },
];

export function AdminLoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('superadmin@majalahmodel.id');
  const [password, setPassword] = useState('AdminModel2026!');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal login');
      saveAdminSession(json.data);
      onLogin(json.data);
      notifications.show({
        title: `Selamat datang, ${json.data.user.full_name}`,
        message: `Masuk sebagai ${json.data.user.role} (JWT Aktif).`,
        color: 'teal',
      });
      if (json.data.user.role === ROLES.EVENT_FINANCE) {
        navigate('/admin/voting/orders');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      notifications.show({ title: 'Login Ditolak', message: err.message, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      mih="100vh"
      style={{
        background: 'linear-gradient(155deg, #0757C4 0%, #0B6FE0 42%, #0E0E10 100%)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
      }}
    >
      <Card
        w="100%"
        maw={440}
        p={{ base: 24, sm: 34 }}
        radius={24}
        style={{ background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,0.35)' }}
      >
        <Group justify="space-between" mb={20}>
          <img
            src="/assets/logo-model.png"
            alt="Majalah MODEL Indonesia"
            style={{ height: 34, width: 'auto', objectFit: 'contain' }}
          />
          <Badge radius={6} style={{ background: 'var(--lime)', color: 'var(--ink)', fontFamily: 'var(--mono)' }}>
            EDITORIAL STUDIO
          </Badge>
        </Group>

        <Text fw={600} fz={26} lh={1.15} style={{ letterSpacing: '-0.03em' }}>
          Login Backoffice /admin
        </Text>
        <Text size="sm" c="dimmed" mt={6} mb={20}>
          Autentikasi JWT terverifikasi ke database MySQL (`mst_users`) dengan kontrol akses 3 peran RBAC.
        </Text>

        <form onSubmit={handleSubmit}>
          <Stack gap={12}>
            <TextInput
              label="Email Redaksi"
              placeholder="superadmin@majalahmodel.id"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              required
            />
            <PasswordInput
              label="Kata Sandi"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              required
            />
            <Button
              type="submit"
              size="md"
              radius={12}
              loading={loading}
              leftSection={<IconLock size={16} />}
              style={{ background: 'var(--ink)', color: 'var(--lime)', marginTop: 6 }}
            >
              Masuk ke Studio CMS
            </Button>
          </Stack>
        </form>

        <Divider my={20} label="Quick-Fill Akun Seed (Dev)" labelPosition="center" />

        <Stack gap={6}>
          {DEMO_ACCOUNTS.map((acc) => (
            <Button
              key={acc.label}
              size="xs"
              variant="light"
              color="dark"
              radius={10}
              justify="space-between"
              leftSection={<IconShieldCheck size={14} />}
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.pass);
              }}
            >
              <span>{acc.label} — {acc.desc}</span>
            </Button>
          ))}
        </Stack>

        <Button
          mt={18}
          fullWidth
          variant="subtle"
          color="gray"
          size="xs"
          leftSection={<IconArrowLeft size={14} />}
          onClick={() => navigate('/')}
        >
          Kembali ke Portal Publik
        </Button>
      </Card>
    </Box>
  );
}
