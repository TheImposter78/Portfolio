'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tooltip } from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { IconBriefcase, IconHelp, IconLayoutDashboard, IconMail, IconSearch, IconSettings, IconSparkles, IconTimeline } from '@tabler/icons-react';
import a from './admin.module.css';

const items = [
  { href: '/admin', label: 'Dashboard', icon: IconLayoutDashboard },
  { href: '/admin/works', label: 'Works', icon: IconBriefcase },
  { href: '/admin/services', label: 'Services', icon: IconSparkles },
  { href: '/admin/experience', label: 'Résumé', icon: IconTimeline },
  { href: '/admin/faqs', label: 'FAQs', icon: IconHelp },
  { href: '/admin/messages', label: 'Messages', icon: IconMail, badge: true },
  { href: '/admin/settings', label: 'Settings', icon: IconSettings },
];

export default function Dock({ unread = 0 }) {
  const pathname = usePathname();
  return (
    <nav className={`${a.dock} ${a.glass}`} aria-label="Admin">
      {items.map((it) => {
        const active = it.href === '/admin' ? pathname === '/admin' : pathname.startsWith(it.href);
        const Icon = it.icon;
        return (
          <Tooltip key={it.href} label={it.label} position="right" withArrow>
            <Link href={it.href} className={`${a.dockItem} ${active ? a.dockActive : ''}`} aria-label={it.label}>
              <Icon size={22} stroke={1.7} />
              {it.badge && unread > 0 && <span className={a.badge}>{unread}</span>}
            </Link>
          </Tooltip>
        );
      })}
      <div className={a.dockDivider} />
      <Tooltip label="Search (Ctrl/Cmd + K)" position="right" withArrow>
        <button type="button" className={a.dockItem} aria-label="Search" onClick={() => spotlight.open()}>
          <IconSearch size={22} stroke={1.7} />
        </button>
      </Tooltip>
    </nav>
  );
}
