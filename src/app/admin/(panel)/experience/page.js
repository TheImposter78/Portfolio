'use client';

import ContentManager from '@/components/admin/ContentManager';

const fields = [
  { name: 'title', label: 'Role or degree', required: true },
  { name: 'org', label: 'Company or school' },
  { name: 'period', label: 'Period', placeholder: '2025 to present' },
  {
    name: 'kind',
    label: 'Group',
    type: 'select',
    default: 'now',
    options: [
      { value: 'now', label: 'Now' },
      { value: 'before', label: 'Before' },
      { value: 'education', label: 'Education' },
    ],
  },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  { name: 'order', label: 'Order', type: 'number', description: 'Lower numbers show first within a group' },
  { name: 'published', label: 'Published', type: 'switch', default: true },
];

export default function ExperienceAdmin() {
  return <ContentManager collectionName="experience" singular="Entry" plural="Résumé" fields={fields} subtitleField="org" hasSlug={false} />;
}
