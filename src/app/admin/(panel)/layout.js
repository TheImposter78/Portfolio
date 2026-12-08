'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Center, Group, Loader, Text } from '@mantine/core';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { IconSearch } from '@tabler/icons-react';
import { useAuth } from '@/context/AuthContext';
import { AdminDataProvider, useAdminData } from '@/context/AdminDataContext';
import Dock from '@/components/admin/Dock';
import a from '@/components/admin/admin.module.css';

function Shell({ children }) {
  const { logout } = useAuth();
  const { data, refresh } = useAdminData();
  const router = useRouter();

  // Child pages dispatch this after saving or deleting so search and badges stay fresh.
  useEffect(() => {
    const handler = () => refresh();
    window.addEventListener('admin:changed', handler);
    return () => window.removeEventListener('admin:changed', handler);
  }, [refresh]);

  const unread = (data.messages || []).filter((m) => !m.read).length;

  const actions = useMemo(() => {
    const group = (label, items, path, titleKey, descKey) => ({
      group: label,
      actions: (items || []).map((it) => ({
        id: `${path}-${it.id}`,
        label: it[titleKey] || '(untitled)',
        description: it[descKey] ? String(it[descKey]).slice(0, 80) : undefined,
        onClick: () => router.push(path),
      })),
    });
    return [
      {
        group: 'Go to',
        actions: [
          { id: 'go-dash', label: 'Dashboard', onClick: () => router.push('/admin') },
          { id: 'go-works', label: 'Works', onClick: () => router.push('/admin/works') },
          { id: 'go-services', label: 'Services', onClick: () => router.push('/admin/services') },
          { id: 'go-exp', label: 'Résumé', onClick: () => router.push('/admin/experience') },
          { id: 'go-faqs', label: 'FAQs', onClick: () => router.push('/admin/faqs') },
          { id: 'go-msgs', label: 'Messages', onClick: () => router.push('/admin/messages') },
          { id: 'go-settings', label: 'Site settings', onClick: () => router.push('/admin/settings') },
        ],
      },
      group('Works', data.projects, '/admin/works', 'title', 'subtitle'),
      group('Services', data.services, '/admin/services', 'title', 'description'),
      group('Résumé', data.experience, '/admin/experience', 'title', 'org'),
      group('FAQs', data.faqs, '/admin/faqs', 'question', 'answer'),
      group('Messages', data.messages, '/admin/messages', 'name', 'message'),
    ].filter((g) => g.actions.length);
  }, [data, router]);

  return (
    <div className={a.shell}>
      <Dock unread={unread} />
      <Spotlight actions={actions} shortcut={['mod + K', '/']} nothingFound="Nothing found" highlightQuery searchProps={{ placeholder: 'Search works, services, messages...' }} />
      <div className={a.main}>
        <div className={a.topbar}>
          <button type="button" className={`${a.searchButton} ${a.glass}`} onClick={() => spotlight.open()}>
            <IconSearch size={18} /> <span>Search everything</span> <kbd>Ctrl K</kbd>
          </button>
          <Group>
            <Button component="a" href="/" target="_blank" variant="subtle" color="gray" size="xs">
              View site
            </Button>
            <Button variant="light" size="xs" onClick={logout}>
              Sign out
            </Button>
          </Group>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function PanelLayout({ children }) {
  const { loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdmin) router.replace('/admin/login');
  }, [loading, isAdmin, router]);

  if (loading || !isAdmin) {
    return (
      <div className={a.shell}>
        <Center mih="100vh">
          <Loader color="burgundy" />
          <Text ml="sm" c="dimmed">Checking access...</Text>
        </Center>
      </div>
    );
  }

  return (
    <AdminDataProvider>
      <Shell>{children}</Shell>
    </AdminDataProvider>
  );
}
