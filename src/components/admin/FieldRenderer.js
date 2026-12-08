'use client';

import { NumberInput, Select, Switch, TagsInput, Textarea, TextInput } from '@mantine/core';
import ImageUpload from './ImageUpload';

// Renders one form field from a config object:
// { name, label, type, required, placeholder, rows, description, options }
export default function FieldRenderer({ field, value, onChange }) {
  const common = { label: field.label, required: field.required, placeholder: field.placeholder, description: field.description };

  switch (field.type) {
    case 'textarea':
      return <Textarea {...common} autosize minRows={field.rows || 3} maxRows={20} value={value ?? ''} onChange={(e) => onChange(e.currentTarget.value)} />;
    case 'image':
      return <ImageUpload label={field.label} description={field.description} value={value} onChange={onChange} />;
    case 'tags':
      return <TagsInput {...common} value={value ?? []} onChange={onChange} />;
    case 'switch':
      return <Switch label={field.label} description={field.description} checked={!!value} onChange={(e) => onChange(e.currentTarget.checked)} />;
    case 'select':
      return <Select {...common} data={field.options} value={value || null} onChange={(v) => onChange(v || '')} allowDeselect={false} />;
    case 'number':
      return <NumberInput {...common} value={value ?? ''} onChange={(v) => onChange(v === '' ? '' : Number(v))} allowDecimal={false} />;
    case 'url':
      return <TextInput {...common} type="url" value={value ?? ''} onChange={(e) => onChange(e.currentTarget.value)} />;
    default:
      return <TextInput {...common} value={value ?? ''} onChange={(e) => onChange(e.currentTarget.value)} />;
  }
}
