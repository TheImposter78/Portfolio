import { Text, Title } from '@mantine/core';
import a from './admin.module.css';

export default function AdminPageHeader({ eyebrow, title, description, children, className = '' }) {
  return (
    <header className={`${a.pageHead} ${className}`}>
      <div className={a.pageTitleBlock}>
        {eyebrow && <span className={a.eyebrow}>{eyebrow}</span>}
        <Title order={1} className={a.pageTitle}>
          {title}
        </Title>
        {description && <Text className={a.pageDescription}>{description}</Text>}
      </div>
      {children && <div className={a.pageActions}>{children}</div>}
    </header>
  );
}
