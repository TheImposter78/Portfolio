'use client';

import { useMemo, useState } from 'react';
import { ActionIcon, Button, Drawer, Group, Loader, ScrollArea, Stack, Table, Text, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { addDoc, collection, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { IconPencil, IconPlus, IconSearch, IconTrash } from '@tabler/icons-react';
import { db } from '@/lib/firebase';
import { slugify } from '@/lib/slug';
import { useAdminData } from '@/context/AdminDataContext';
import AdminPageHeader from './AdminPageHeader';
import FieldRenderer from './FieldRenderer';
import a from './admin.module.css';

function emptyForm(fields) {
  const form = {};
  for (const f of fields) {
    if (f.type === 'tags') form[f.name] = [];
    else if (f.type === 'switch') form[f.name] = f.default ?? false;
    else form[f.name] = f.default ?? '';
  }
  return form;
}

const byOrder = (x, y) => {
  const xo = Number.isFinite(x.order) ? x.order : 9999;
  const yo = Number.isFinite(y.order) ? y.order : 9999;
  return xo - yo || (y.createdAt ?? 0) - (x.createdAt ?? 0);
};

function formatDate(value) {
  const timestamp = typeof value === 'number' ? value : value?.toMillis?.() || 0;
  return timestamp ? new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
}

/**
 * Generic CRUD screen for a Firestore collection, with a side sheet form.
 * Props: collectionName, singular, plural, fields, titleField, subtitleField, hasSlug
 */
export default function ContentManager({ collectionName, singular, plural, fields, titleField = 'title', subtitleField, hasSlug = true }) {
  const { data, loaded, refresh } = useAdminData();
  const items = useMemo(() => [...(data[collectionName] || [])].sort(byOrder), [data, collectionName]);
  const hasPublished = fields.some((f) => f.name === 'published');

  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = existing
  const [form, setForm] = useState(emptyForm(fields));
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const visible = items.filter((i) => `${i[titleField] || ''} ${i[subtitleField] || ''}`.toLowerCase().includes(filter.toLowerCase()));

  function openNew() {
    const nextOrder = items.reduce((m, i) => Math.max(m, Number.isFinite(i.order) ? i.order : 0), 0) + 1;
    setForm({ ...emptyForm(fields), ...(fields.some((f) => f.name === 'order') ? { order: nextOrder } : {}) });
    setEditing({});
  }

  function openEdit(item) {
    setForm({ ...emptyForm(fields), ...item });
    setEditing(item);
  }

  async function save() {
    if (!String(form[titleField] || '').trim()) {
      notifications.show({ color: 'red', message: `${fields.find((f) => f.name === titleField)?.label || titleField} is required` });
      return;
    }
    setSaving(true);
    try {
      const now = Date.now();
      const payload = {};
      for (const f of fields) payload[f.name] = form[f.name] === '' && f.type === 'number' ? null : form[f.name];
      if (hasSlug) {
        payload.slug = slugify(form.slug || form[titleField]);
        const clash = items.find((i) => i.slug === payload.slug && i.id !== editing?.id);
        if (clash) {
          notifications.show({ color: 'red', title: 'Slug already used', message: `Change the title or slug, "${payload.slug}" exists.` });
          setSaving(false);
          return;
        }
      }
      payload.updatedAt = now;

      if (editing?.id) await setDoc(doc(db, collectionName, editing.id), payload, { merge: true });
      else await addDoc(collection(db, collectionName), { ...payload, createdAt: now });

      notifications.show({ color: 'green', message: `${singular} saved` });
      setEditing(null);
      await refresh();
    } catch (err) {
      notifications.show({ color: 'red', title: 'Save failed', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item[titleField]}"? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, collectionName, item.id));
      notifications.show({ color: 'green', message: `${singular} deleted` });
      await refresh();
    } catch (err) {
      notifications.show({ color: 'red', title: 'Delete failed', message: err.message });
    }
  }

  async function togglePublished(item) {
    try {
      await setDoc(doc(db, collectionName, item.id), { published: !item.published, updatedAt: Date.now() }, { merge: true });
      await refresh();
    } catch (err) {
      notifications.show({ color: 'red', message: err.message });
    }
  }

  return (
    <Stack className={a.manager} gap="lg">
      <AdminPageHeader
        eyebrow="Content library"
        title={plural}
        description={`${items.length} ${items.length === 1 ? singular.toLowerCase() : plural.toLowerCase()}${hasPublished ? ` · ${items.filter((item) => item.published).length} published` : ''}.`}
      >
        <Button leftSection={<IconPlus size={16} />} onClick={openNew}>
          New {singular.toLowerCase()}
        </Button>
      </AdminPageHeader>

      <section className={`${a.glass} ${a.managerPanel}`}>
        <div className={a.managerToolbar}>
          <span className={a.managerCount}>
            {visible.length} {visible.length === 1 ? 'record' : 'records'}
            {filter && ` matching “${filter}”`}
          </span>
          <TextInput
            className={a.managerSearch}
            leftSection={<IconSearch size={16} />}
            placeholder={`Filter ${plural.toLowerCase()}...`}
            value={filter}
            onChange={(e) => setFilter(e.currentTarget.value)}
            aria-label={`Filter ${plural.toLowerCase()}`}
          />
        </div>
        {!loaded ? (
          <div className={a.managerEmpty} role="status">
            <Loader size="sm" color="burgundy" />
            <Text size="sm">Loading {plural.toLowerCase()}…</Text>
          </div>
        ) : visible.length === 0 ? (
          <div className={a.managerEmpty} role="status">
            <strong>{items.length === 0 ? `Your ${plural.toLowerCase()} will live here.` : 'No matching records.'}</strong>
            <span>{items.length === 0 ? `Create your first ${singular.toLowerCase()} to get started.` : 'Try a different search term.'}</span>
          </div>
        ) : (
          <ScrollArea>
            <Table className={a.recordsTable} verticalSpacing="sm" highlightOnHover={false} withRowBorders={false}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={60}>#</Table.Th>
                  <Table.Th>{singular}</Table.Th>
                  {hasPublished && <Table.Th>Status</Table.Th>}
                  <Table.Th>Updated</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {visible.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {Number.isFinite(item.order) ? item.order : '-'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text fw={500} lineClamp={1}>
                        {item[titleField]}
                      </Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {subtitleField && item[subtitleField] ? item[subtitleField] : hasSlug ? `/${item.slug}` : ''}
                      </Text>
                    </Table.Td>
                    {hasPublished && (
                      <Table.Td>
                        <button
                          type="button"
                          className={`${a.statusButton} ${item.published ? a.statusPublished : ''}`}
                          aria-pressed={!!item.published}
                          onClick={() => togglePublished(item)}
                        >
                          <span className={a.statusDot} />
                          {item.published ? 'Published' : 'Draft'}
                        </button>
                      </Table.Td>
                    )}
                    <Table.Td>
                      <time className={a.managerCount} dateTime={item.updatedAt ? new Date(item.updatedAt).toISOString() : undefined}>
                        {formatDate(item.updatedAt)}
                      </time>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={6} justify="flex-end" wrap="nowrap">
                        <ActionIcon variant="light" onClick={() => openEdit(item)} aria-label={`Edit ${item[titleField] || singular.toLowerCase()}`}>
                          <IconPencil size={16} />
                        </ActionIcon>
                        <ActionIcon variant="light" color="red" onClick={() => remove(item)} aria-label={`Delete ${item[titleField] || singular.toLowerCase()}`}>
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </section>

      <Drawer
        opened={editing !== null}
        onClose={() => setEditing(null)}
        position="right"
        size="lg"
        title={<Text fw={700}>{editing?.id ? `Edit ${singular.toLowerCase()}` : `New ${singular.toLowerCase()}`}</Text>}
        closeOnClickOutside={false}
        overlayProps={{ backgroundOpacity: 0.55, blur: 4 }}
        classNames={{ content: a.drawerContent, header: a.drawerHeader, title: a.drawerTitle }}
      >
        <Stack pb="xl">
          {fields.map((f) => (
            <FieldRenderer key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm((prev) => ({ ...prev, [f.name]: v }))} />
          ))}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              Save
            </Button>
          </Group>
        </Stack>
      </Drawer>
    </Stack>
  );
}
