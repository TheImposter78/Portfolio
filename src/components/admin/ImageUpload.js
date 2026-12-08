'use client';

import { useState } from 'react';
import { Button, FileButton, Group, Image, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { uploadImage } from '@/lib/cloudinary';

export default function ImageUpload({ label, description, value, onChange }) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(file) {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      notifications.show({ color: 'red', title: 'Upload failed', message: err.message });
    } finally {
      setUploading(false);
    }
  }

  return (
    <Stack gap={6}>
      <div>
        <Text size="sm" fw={500}>
          {label}
        </Text>
        {description && (
          <Text size="xs" c="dimmed">
            {description}
          </Text>
        )}
      </div>
      {value && <Image src={value} alt="" h={140} w="auto" fit="contain" radius="md" style={{ alignSelf: 'flex-start' }} />}
      <Group gap="xs">
        <FileButton onChange={handleFile} accept="image/png,image/jpeg,image/webp,image/gif">
          {(props) => (
            <Button {...props} variant="default" size="xs" loading={uploading}>
              {value ? 'Replace image' : 'Upload image'}
            </Button>
          )}
        </FileButton>
        {value && (
          <Button variant="subtle" color="red" size="xs" onClick={() => onChange('')}>
            Remove
          </Button>
        )}
      </Group>
    </Stack>
  );
}
