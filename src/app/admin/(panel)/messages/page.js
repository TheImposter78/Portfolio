'use client';

import { useState } from 'react';
import { ActionIcon, Badge, Button, Drawer, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { IconMail, IconTrash } from '@tabler/icons-react';
import { db } from '@/lib/firebase';
import { useAdminData } from '@/context/AdminDataContext';
import a from '@/components/admin/admin.module.css';

export default function MessagesAdmin() {
  const { data, loaded, refresh } = useAdminData();
  const [open, setOpen] = useState(null);
  const messages = [...(data.messages || [])].sort((x, y) => (y.createdAt ?? 0) - (x.createdAt ?? 0));
  const unread = messages.filter((m) => !m.read).length;

  async function setRead(m, read) {
    try {
      await setDoc(doc(db, 'messages', m.id), { read }, { merge: true });
      await refresh();
    } catch (err) {
      notifications.show({ color: 'red', message: err.message });
    }
  }

  async function openMessage(m) {
    setOpen(m);
    if (!m.read) setRead(m, true);
  }

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    try {
      await deleteDoc(doc(db, 'messages', m.id));
      setOpen(null);
      await refresh();
      notifications.show({ color: 'green', message: 'Message deleted' });
    } catch (err) {
      notifications.show({ color: 'red', message: err.message });
    }
  }

  return (
    <Stack>
      <div className={a.pageHead}>
        <Title order={2}>Messages</Title>
        <Text c="dimmed" size="sm">
          {messages.length} total, {unread} unread. Sent from your Contact page.
        </Text>
      </div>

      <div className={a.glass} style={{ overflow: 'hidden' }}>
        {!loaded ? (
          <Group justify="center" p="xl">
            <Loader size="sm" color="burgundy" />
          </Group>
        ) : messages.length === 0 ? (
          <Text c="dimmed" p="xl" ta="center">
            No messages yet.
          </Text>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`${a.rowHover} ${!m.read ? a.unread : ''}`}
              style={{ padding: '14px 20px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
              onClick={() => openMessage(m)}
            >
              <Group justify="space-between" wrap="nowrap">
                <div style={{ minWidth: 0 }}>
                  <Group gap="xs">
                    <Text fw={m.read ? 500 : 700}>{m.name}</Text>
                    {!m.read && <Badge size="xs" color="pink">New</Badge>}
                  </Group>
                  <Text size="sm" c="dimmed" lineClamp={1}>
                    {m.message}
                  </Text>
                </div>
                <Text size="xs" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                  {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}
                </Text>
              </Group>
            </div>
          ))
        )}
      </div>

      <Drawer opened={!!open} onClose={() => setOpen(null)} position="right" size="lg" title={<Text fw={700}>Message</Text>} overlayProps={{ backgroundOpacity: 0.55, blur: 4 }}>
        {open && (
          <Stack>
            <div>
              <Text fw={700} size="lg">{open.name}</Text>
              <Text size="sm" c="dimmed">
                {open.email} · {open.createdAt ? new Date(open.createdAt).toLocaleString() : ''}
              </Text>
            </div>
            <Text style={{ whiteSpace: 'pre-wrap' }}>{open.message}</Text>
            <Group mt="md">
              <Button component="a" href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your message')}`} leftSection={<IconMail size={16} />}>
                Reply by email
              </Button>
              <Button variant="default" onClick={() => { setRead(open, false); setOpen(null); }}>
                Mark unread
              </Button>
              <ActionIcon variant="light" color="red" size="lg" onClick={() => remove(open)} aria-label="Delete">
                <IconTrash size={18} />
              </ActionIcon>
            </Group>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}
