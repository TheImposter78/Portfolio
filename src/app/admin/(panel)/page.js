'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Badge, Button, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { doc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAdminData } from '@/context/AdminDataContext';
import { sampleExperience, sampleFaqs, sampleServices, sampleSettings, sampleWorks } from '@/lib/sample';
import CountUp from '@/components/admin/CountUp';
import a from '@/components/admin/admin.module.css';

function Stat({ label, value, hint, href }) {
  return (
    <Link href={href} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className={`${a.glass} ${a.stat}`}>
        <div className={a.statLabel}>{label}</div>
        <div className={a.statValue}>
          <CountUp value={value} />
        </div>
        <Text size="xs" c="dimmed">
          {hint}
        </Text>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { data, loaded, refresh } = useAdminData();
  const [seeding, setSeeding] = useState(false);

  const works = data.projects || [];
  const services = data.services || [];
  const messages = [...(data.messages || [])].sort((x, y) => (y.createdAt ?? 0) - (x.createdAt ?? 0));
  const unread = messages.filter((m) => !m.read).length;
  const isEmpty = loaded && works.length === 0 && services.length === 0;

  async function loadSample() {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'settings', 'site'), sampleSettings, { merge: true });
      sampleWorks.forEach(({ id, ...rest }) => batch.set(doc(db, 'projects', id), rest));
      sampleServices.forEach(({ id, ...rest }) => batch.set(doc(db, 'services', id), rest));
      sampleFaqs.forEach(({ id, ...rest }) => batch.set(doc(db, 'faqs', id), rest));
      sampleExperience.forEach(({ id, ...rest }) => batch.set(doc(db, 'experience', id), rest));
      await batch.commit();
      await refresh();
      notifications.show({ color: 'green', message: 'Sample content added. Edit or delete it any time.' });
    } catch (err) {
      notifications.show({ color: 'red', title: 'Could not add sample content', message: err.message });
    } finally {
      setSeeding(false);
    }
  }

  return (
    <Stack gap="lg">
      <div className={a.pageHead}>
        <Title order={2}>Dashboard</Title>
        <Text c="dimmed" size="sm">
          Everything you publish here appears on your site within a minute.
        </Text>
      </div>

      {isEmpty && (
        <Alert color="pink" variant="light" title="Your site is empty">
          <Group justify="space-between">
            <Text size="sm">Add sample content to see the full site, then replace it with your own.</Text>
            <Button size="xs" loading={seeding} onClick={loadSample}>
              Add sample content
            </Button>
          </Group>
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        <Stat label="Works" value={works.length} hint={`${works.filter((w) => w.published).length} published`} href="/admin/works" />
        <Stat label="Services" value={services.length} hint={`${services.filter((s) => s.published).length} published`} href="/admin/services" />
        <Stat label="Unread messages" value={unread} hint={`${messages.length} total`} href="/admin/messages" />
        <Stat label="FAQs" value={(data.faqs || []).length} hint="Shown on Home and Services" href="/admin/faqs" />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }}>
        <div className={a.glass} style={{ padding: 22 }}>
          <Group justify="space-between" mb="sm">
            <Title order={4}>Recent messages</Title>
            <Button component={Link} href="/admin/messages" variant="subtle" size="xs">
              View all
            </Button>
          </Group>
          {messages.length === 0 ? (
            <Text c="dimmed" size="sm">No messages yet.</Text>
          ) : (
            <Stack gap="xs">
              {messages.slice(0, 5).map((m) => (
                <Group key={m.id} justify="space-between" wrap="nowrap">
                  <div style={{ minWidth: 0 }}>
                    <Group gap={6}>
                      <Text size="sm" fw={m.read ? 400 : 700}>{m.name}</Text>
                      {!m.read && <Badge size="xs" color="pink">New</Badge>}
                    </Group>
                    <Text size="xs" c="dimmed" lineClamp={1}>{m.message}</Text>
                  </div>
                  <Text size="xs" c="dimmed">{m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}</Text>
                </Group>
              ))}
            </Stack>
          )}
        </div>

        <div className={a.glass} style={{ padding: 22 }}>
          <Title order={4} mb="sm">Quick actions</Title>
          <Stack gap="xs">
            <Button component={Link} href="/admin/works" variant="light" justify="flex-start">Add a project</Button>
            <Button component={Link} href="/admin/settings" variant="light" justify="flex-start">Edit intro, about and links</Button>
            <Button component={Link} href="/admin/experience" variant="light" justify="flex-start">Update résumé</Button>
            <Button component="a" href="/" target="_blank" variant="default" justify="flex-start">Open public site</Button>
          </Stack>
        </div>
      </SimpleGrid>
    </Stack>
  );
}
