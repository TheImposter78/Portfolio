'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tooltip } from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { IconBriefcase, IconHelp, IconLayoutDashboard, IconLogout, IconMail, IconSearch, IconSettings, IconSparkles, IconTimeline } from '@tabler/icons-react';
import { useAuth } from '@/context/AuthContext';
import a from './admin.module.css';

const groups = [
  {
    label: 'Workspace',
    items: [{ href: '/admin', label: 'Overview', icon: IconLayoutDashboard }],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/works', label: 'Works & projects', icon: IconBriefcase },
      { href: '/admin/services', label: 'Services', icon: IconSparkles },
      { href: '/admin/experience', label: 'Experience', icon: IconTimeline },
      { href: '/admin/faqs', label: 'FAQs', icon: IconHelp },
    ],
  },
  {
    label: 'Studio',
    items: [
      { href: '/admin/messages', label: 'Messages', icon: IconMail, badge: true },
      { href: '/admin/settings', label: 'Website settings', icon: IconSettings },
    ],
  },
];

export default function Dock({ unread = 0 }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const identity = user?.displayName || user?.email || 'Studio admin';
  const initials = identity
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <aside className={`${a.dock} ${a.glass}`}>
      <Link href="/admin" className={a.dockBrand} aria-label="Portfolio studio dashboard">
        <span className={a.brandMark}>
          <IconSparkles size={22} stroke={1.8} />
        </span>
        <span className={a.brandCopy}>
          <strong>Portfolio</strong>
          <small>Studio workspace</small>
        </span>
      </Link>

      <button type="button" className={a.dockSearch} onClick={() => spotlight.open()}>
        <IconSearch size={17} stroke={1.8} />
        <span>Search or ask</span>
        <kbd>Ctrl K</kbd>
      </button>

      <nav className={a.dockNav} aria-label="Admin">
        {groups.map((group) => (
          <div className={a.navGroup} key={group.label}>
            <span className={a.navLabel}>{group.label}</span>
            {group.items.map((item) => {
              const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Tooltip key={item.href} label={item.label} position="right" withArrow>
                  <Link
                    href={item.href}
                    className={`${a.dockItem} ${active ? a.dockActive : ''}`}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span className={a.dockIcon}>
                      <Icon size={20} stroke={1.7} />
                    </span>
                    <span className={a.dockLabel}>{item.label}</span>
                    {item.badge && unread > 0 && <span className={a.badge}>{unread}</span>}
                  </Link>
                </Tooltip>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={a.dockProfile}>
        <span className={a.profileAvatar} aria-hidden="true">
          {initials || 'SA'}
        </span>
        <span className={a.profileMeta}>
          <strong>{identity}</strong>
          <span>Administrator</span>
        </span>
        <Tooltip label="Sign out" position="right" withArrow>
          <button type="button" className={a.profileAction} onClick={logout} aria-label="Sign out">
            <IconLogout size={18} stroke={1.7} />
          </button>
        </Tooltip>
      </div>
      <button type="button" className={`${a.dockItem} ${a.mobileLogout}`} onClick={logout} aria-label="Sign out" title="Sign out">
        <span className={a.dockIcon}>
          <IconLogout size={19} stroke={1.7} />
        </span>
      </button>
    </aside>
  );
}
