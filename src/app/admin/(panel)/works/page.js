'use client';

import ContentManager from '@/components/admin/ContentManager';

const fields = [
  { name: 'title', label: 'Project name', required: true },
  { name: 'slug', label: 'URL slug', description: 'Leave empty to generate from the name' },
  { name: 'subtitle', label: 'Short descriptor', placeholder: 'Brand and digital studio, London', description: 'Shown under the title' },
  { name: 'category', label: 'Category / platform', placeholder: 'Next.js, WordPress, UI/UX...' },
  { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, description: 'Shown on the home page and cards' },
  { name: 'description', label: 'Case study', type: 'textarea', rows: 10, description: 'Separate paragraphs with a blank line' },
  { name: 'coverImage', label: 'Cover image', type: 'image' },
  { name: 'tags', label: 'Tags', type: 'tags', description: 'Press Enter after each tag' },
  { name: 'metricValue', label: 'Highlight number', placeholder: '40' },
  { name: 'metricLabel', label: 'Highlight label', placeholder: 'screens, designed and built' },
  { name: 'liveUrl', label: 'Live URL', type: 'url' },
  { name: 'repoUrl', label: 'Repository URL', type: 'url' },
  { name: 'order', label: 'Order', type: 'number', description: 'Lower numbers show first' },
  { name: 'featured', label: 'Featured on home page', type: 'switch' },
  { name: 'published', label: 'Published', type: 'switch', default: true, description: 'Drafts are only visible here' },
];

export default function WorksAdmin() {
  return <ContentManager collectionName="projects" singular="Project" plural="Works" fields={fields} subtitleField="subtitle" />;
}
