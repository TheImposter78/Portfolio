'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Center, Divider, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useAuth } from '@/context/AuthContext';
import a from '@/components/admin/admin.module.css';

export default function LoginPage() {
  const { user, loading, isAdmin, loginWithEmail, loginWithGoogle, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && isAdmin) router.replace('/admin');
  }, [loading, isAdmin, router]);

  async function run(action) {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err.code === 'auth/popup-closed-by-user' ? '' : 'Sign in failed. Check your details and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={a.shell}>
      <Center mih="100vh" p="md">
        <div className={a.glass} style={{ width: 400, maxWidth: '100%', padding: 32 }}>
          <Stack gap="md">
            <div>
              <Title order={2}>Admin login</Title>
              <Text c="dimmed" size="sm">
                Sign in to manage your portfolio.
              </Text>
            </div>

            {user && !isAdmin && !loading && (
              <Alert color="red" title="Not authorised">
                This account is not the site admin.{' '}
                <Text component="a" href="#" size="sm" td="underline" onClick={(e) => { e.preventDefault(); logout(); }}>
                  Sign out
                </Text>
              </Alert>
            )}
            {error && <Alert color="red">{error}</Alert>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(() => loginWithEmail(email, password));
              }}
            >
              <Stack gap="sm">
                <TextInput label="Email" type="email" required value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
                <PasswordInput label="Password" required value={password} onChange={(e) => setPassword(e.currentTarget.value)} />
                <Button type="submit" loading={busy}>
                  Sign in
                </Button>
              </Stack>
            </form>

            <Divider label="or" labelPosition="center" />
            <Button variant="default" loading={busy} onClick={() => run(loginWithGoogle)}>
              Continue with Google
            </Button>
          </Stack>
        </div>
      </Center>
    </div>
  );
}
