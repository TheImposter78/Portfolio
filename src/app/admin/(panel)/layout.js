'use client';

import { useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Alert, Button, Center, Group, Loader, Text } from '@mantine/core';
import { Spotlight, spotlight } from '@mantine/spotlight';
import { IconExternalLink, IconSearch } from '@tabler/icons-react';
import { useAuth } from '@/context/AuthContext';
import { AdminDataProvider, useAdminData } from '@/context/AdminDataContext';
import Dock from '@/components/admin/Dock';
import a from '@/components/admin/admin.module.css';

function Shell({ children }) {
  const { data, error, refresh } = useAdminData();
  const router = useRouter();
  const pathname = usePathname();

  // Child pages dispatch this after saving or deleting so search and badges stay fresh.
  useEffect(() => {
    const handler = () => refresh();
    window.addEventListener('admin:changed', handler);
    return () => window.removeEventListener('admin:changed', handler);
  }, [refresh]);

  const unread = (data.messages || []).filter((m) => !m.read).length;
  const activePage = [
    { path: '/admin/works', label: 'Works & projects' },
    { path: '/admin/services', label: 'Services' },
    { path: '/admin/experience', label: 'Experience' },
    { path: '/admin/faqs', label: 'FAQs' },
    { path: '/admin/messages', label: 'Messages' },
    { path: '/admin/settings', label: 'Website settings' },
  ].find((page) => pathname?.startsWith(page.path));
  const pageLabel = activePage?.label || 'Overview';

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
      <main className={a.main}>
        <header className={a.topbar}>
          <div className={a.topbarContext}>
            <span className={a.topbarLabel}>Portfolio studio</span>
            <span className={a.topbarTitle}>{pageLabel}</span>
          </div>
          <div className={a.topbarActions}>
            <button type="button" className={a.searchButton} onClick={() => spotlight.open()}>
              <IconSearch size={17} />
              <span>Search everything</span>
              <kbd>Ctrl K</kbd>
            </button>
            <Button component="a" href="/" target="_blank" rel="noreferrer" variant="default" rightSection={<IconExternalLink size={15} />}>
              View site
            </Button>
          </div>
        </header>
        <div className={a.routeStage} key={pathname}>
          {error && (
            <Alert className={a.loadError} color="red" title="Your content could not be loaded">
              <Group justify="space-between" gap="sm">
                <Text size="sm">Check your connection or Firestore permissions, then try again.</Text>
                <Button size="xs" variant="default" onClick={refresh}>
                  Retry
                </Button>
              </Group>
            </Alert>
          )}
          {children}
        </div>
      </main>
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
        <Center className={a.loadingStage}>
          <Loader color="burgundy" size="sm" />
          <Text size="sm">Checking your access…</Text>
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
