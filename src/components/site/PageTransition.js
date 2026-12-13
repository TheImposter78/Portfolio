'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const MAX_WAIT_MS = 2000; // safety net if the next page is very slow
const MAIN_PAGES = ['/', '/works', '/services', '/about', '/contact'];

// Uses the browser's View Transitions API: the new page rises from the bottom
// while the top bar stays. The animation itself lives in globals.css.
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  const finishRef = useRef(null); // resolves the pending transition
  const busyRef = useRef(false);

  // The new page is ready: let the browser play the animation straight away
  useEffect(() => {
    if (pathRef.current === pathname) return;
    pathRef.current = pathname;
    if (finishRef.current) {
      // Always start the new page at the top (unless the link points to a section)
      if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      finishRef.current();
    }
  }, [pathname]);

  // Load pages in advance so a click does not have to wait for the network
  useEffect(() => {
    const done = new Set();

    function warm(href) {
      if (done.has(href)) return;
      done.add(href);
      router.prefetch(href);
    }

    function onHover(e) {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith('/admin')) return;
      warm(url.pathname + url.search);
    }

    const timer = setTimeout(() => MAIN_PAGES.forEach(warm), 0);
    document.addEventListener('pointerover', onHover, true);
    document.addEventListener('touchstart', onHover, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerover', onHover, true);
      document.removeEventListener('touchstart', onHover, true);
    };
  }, [router]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function onClick(e) {
      if (!document.startViewTransition || reduceMotion.matches) return; // older browsers: normal navigation
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;

      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith('/admin')) return;

      // Already on this page
      if (url.pathname === window.location.pathname) {
        if (url.hash) return; // let the browser jump to the section
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      e.preventDefault(); // stop Next's own navigation, we start it inside the transition
      if (busyRef.current) return;
      busyRef.current = true;

      const href = url.pathname + url.search + url.hash;
      const transition = document.startViewTransition(
        () =>
          new Promise((resolve) => {
            const timer = setTimeout(resolve, MAX_WAIT_MS);
            finishRef.current = () => {
              clearTimeout(timer);
              resolve();
            };
            router.push(href);
          })
      );

      const done = () => {
        busyRef.current = false;
        finishRef.current = null;
      };
      transition.ready.catch(() => {});
      transition.finished.then(done, done);
    }

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
