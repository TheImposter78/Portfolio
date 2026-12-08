'use client';

import ContentManager from '@/components/admin/ContentManager';

const fields = [
  { name: 'question', label: 'Question', required: true },
  { name: 'answer', label: 'Answer', type: 'textarea', rows: 5, required: true },
  { name: 'order', label: 'Order', type: 'number', description: 'Lower numbers show first' },
  { name: 'published', label: 'Published', type: 'switch', default: true },
];

export default function FaqsAdmin() {
  return <ContentManager collectionName="faqs" singular="FAQ" plural="FAQs" fields={fields} titleField="question" subtitleField="answer" hasSlug={false} />;
}
