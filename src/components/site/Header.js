'use client';

import { useEffect, useRef, useState } from 'react';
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
  const [hidden, setHidden] = useState(false);
  const openRef = useRef(false);
  const pathname = usePathname();
  const first = (name || 'Ritish K.c.').split(' ')[0];

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Always show the header (and close the menu) on a new page
  useEffect(() => {
    setHidden(false);
    setOpen(false);
  }, [pathname]);

  // Hide when scrolling down, show again when scrolling up
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      const y = window.scrollY;
      const delta = y - lastY;
      if (y < 80 || openRef.current) {
        setHidden(false);
        lastY = y;
      } else if (delta > 8) {
        setHidden(true);
        lastY = y;
      } else if (delta < -8) {
        setHidden(false);
        lastY = y;
      }
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`${s.header} ${hidden ? s.headerHidden : ''}`}>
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
