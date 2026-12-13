'use client';

import { useEffect, useState } from 'react';
import { Button, Loader, Stack, Tabs } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import FieldRenderer from '@/components/admin/FieldRenderer';
import a from '@/components/admin/admin.module.css';

const sections = [
  {
    key: 'hero',
    label: 'Home',
    fields: [
      { name: 'name', label: 'Your name', placeholder: 'Ritish K.c.' },
      { name: 'role', label: 'Role line', placeholder: 'Web developer and writer' },
      { name: 'availability', label: 'Availability text', placeholder: 'Available for projects from January' },
      { name: 'intro', label: 'Intro sentence', type: 'textarea', rows: 3, description: 'Big text under the hero' },
      { name: 'avatar', label: 'Small avatar', type: 'image', description: 'Shown next to your role in the hero' },
    ],
  },
  {
    key: 'about',
    label: 'About',
    fields: [
      { name: 'aboutHeadline', label: 'About headline', placeholder: "I'm Ritish." },
      { name: 'about', label: 'About text', type: 'textarea', rows: 10, description: 'Separate paragraphs with a blank line' },
      { name: 'photo', label: 'Portrait photo', type: 'image' },
      { name: 'location', label: 'Location', placeholder: 'Kathmandu, Nepal' },
    ],
  },
  {
    key: 'resume',
    label: 'Résumé',
    fields: [
      { name: 'skills', label: 'Tools and skills', type: 'tags', description: 'Press Enter after each one' },
      { name: 'resumeUrl', label: 'CV link (PDF)', type: 'url', description: 'Link to your CV, for example a Google Drive share link' },
    ],
  },
  {
    key: 'contact',
    label: 'Contact',
    fields: [
      { name: 'email', label: 'Public email' },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
      { name: 'github', label: 'GitHub URL', type: 'url' },
      { name: 'twitter', label: 'Twitter / X URL', type: 'url' },
      { name: 'instagram', label: 'Instagram URL', type: 'url' },
    ],
  },
];

export default function SettingsPage() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, 'settings', 'site'))
      .then((snap) => snap.exists() && setForm(snap.data()))
      .catch((err) => notifications.show({ color: 'red', message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), { ...form, updatedAt: Date.now() }, { merge: true });
      notifications.show({ color: 'green', message: 'Settings saved. The public site updates within a minute.' });
    } catch (err) {
      notifications.show({ color: 'red', title: 'Save failed', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader color="burgundy" />;

  return (
    <Stack gap="lg">
      <AdminPageHeader
        eyebrow="Portfolio identity"
        title="Website settings"
        description="Shape your introduction, about page, résumé and public links."
      >
        <Button loading={saving} onClick={save}>
          Save settings
        </Button>
      </AdminPageHeader>

      <section className={`${a.glass} ${a.settingsCard}`}>
        <Tabs defaultValue="hero" keepMounted={false}>
          <Tabs.List className={a.settingsTabs}>
            {sections.map((s) => (
              <Tabs.Tab key={s.key} value={s.key}>
                {s.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {sections.map((s) => (
            <Tabs.Panel key={s.key} value={s.key}>
              <Stack>
                {s.fields.map((f) => (
                  <FieldRenderer key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm((p) => ({ ...p, [f.name]: v }))} />
                ))}
              </Stack>
            </Tabs.Panel>
          ))}
        </Tabs>
      </section>
    </Stack>
  );
}
