'use client';

import ContentManager from '@/components/admin/ContentManager';

const fields = [
  { name: 'title', label: 'Service name', required: true },
  { name: 'slug', label: 'URL slug', description: 'Used for the link /services#slug. Leave empty to generate' },
  { name: 'description', label: 'One-line description', type: 'textarea', rows: 2 },
  { name: 'details', label: 'More details', type: 'textarea', rows: 6, description: 'Shown on the Services page. Separate paragraphs with a blank line' },
  { name: 'order', label: 'Order', type: 'number', description: 'Lower numbers show first' },
  { name: 'published', label: 'Published', type: 'switch', default: true },
];

export default function ServicesAdmin() {
  return <ContentManager collectionName="services" singular="Service" plural="Services" fields={fields} subtitleField="description" />;
}
