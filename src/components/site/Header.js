'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import s from './site.module.css';

const links = [
  { href: '/works', label: 'Works' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Header({ name }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const first = (name || 'Ritish K.c.').split(' ')[0];

  return (
    <header className={s.header}>
      <div className={s.headerInner}>
        <Link href="/" className={s.brand} onClick={() => setOpen(false)}>
          {first}
          <span>.</span>
        </Link>
        <button type="button" className={s.menuButton} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={`${s.nav} ${open ? s.navOpen : ''}`} aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${s.navLink} ${pathname.startsWith(l.href) ? s.navLinkActive : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/contact" className={s.button} onClick={() => setOpen(false)}>
            Start a project
          </Link>
        </nav>
      </div>
    </header>
  );
}
