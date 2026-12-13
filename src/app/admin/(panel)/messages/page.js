'use client';

import { useState } from 'react';
import { ActionIcon, Button, Drawer, Group, Loader, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { IconMail, IconTrash } from '@tabler/icons-react';
import { db } from '@/lib/firebase';
import { useAdminData } from '@/context/AdminDataContext';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import a from '@/components/admin/admin.module.css';

function timestampValue(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  return 0;
}

function formatDate(value, options) {
  const timestamp = timestampValue(value);
  return timestamp ? new Date(timestamp).toLocaleString(undefined, options) : '—';
}

export default function MessagesAdmin() {
  const { data, loaded, refresh } = useAdminData();
  const [open, setOpen] = useState(null);
  const messages = [...(data.messages || [])].sort((x, y) => timestampValue(y.createdAt) - timestampValue(x.createdAt));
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
    if (!m.read) await setRead(m, true);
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
    <Stack gap="lg">
      <AdminPageHeader
        eyebrow="Studio inbox"
        title="Messages"
        description={`${messages.length} total · ${unread} unread. Notes sent through your contact page.`}
      />

      <section className={`${a.glass} ${a.managerPanel}`} aria-label="Contact messages">
        {!loaded ? (
          <Group justify="center" p="xl" role="status">
            <Loader size="sm" color="burgundy" />
            <Text size="sm">Loading your inbox…</Text>
          </Group>
        ) : messages.length === 0 ? (
          <div className={a.managerEmpty} role="status">
            <span className={a.listIcon} aria-hidden="true">
              <IconMail size={19} />
            </span>
            <strong>Your inbox is quiet.</strong>
            <span>New contact messages will appear here.</span>
          </div>
        ) : (
          messages.map((m) => (
            <button
              type="button"
              key={m.id}
              className={`${a.messageRow} ${!m.read ? a.unread : ''}`}
              onClick={() => openMessage(m)}
            >
              <div className={a.messageBody}>
                <span className={a.messageName}>
                  {m.name || 'Unknown sender'}
                  {!m.read && <span className={`${a.statusButton} ${a.statusBadge}`}>New</span>}
                </span>
                <span className={a.messagePreview}>{m.message || 'No message text'}</span>
              </div>
              <time className={a.listDate} dateTime={timestampValue(m.createdAt) ? new Date(timestampValue(m.createdAt)).toISOString() : undefined}>
                {formatDate(m.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
              </time>
            </button>
          ))
        )}
      </section>

      <Drawer
        opened={!!open}
        onClose={() => setOpen(null)}
        position="right"
        size="lg"
        title={<Text fw={700}>Message</Text>}
        overlayProps={{ backgroundOpacity: 0.55, blur: 4 }}
        classNames={{ content: a.drawerContent, header: a.drawerHeader, title: a.drawerTitle }}
      >
        {open && (
          <Stack>
            <div>
              <Text fw={700} size="lg">{open.name}</Text>
              <Text size="sm" c="dimmed">
                {open.email} · {formatDate(open.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}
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
