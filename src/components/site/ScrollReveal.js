'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Makes content below the first screen fade up as you scroll to it.
// It finds the blocks by structure, so no changes are needed in the pages.
// The styles are in globals.css ([data-reveal]).

const LIST_TAGS = new Set(['DIV', 'A', 'ARTICLE', 'DETAILS']);

function isRepeatedList(kids) {
  return kids.length >= 2 && LIST_TAGS.has(kids[0].tagName) && kids.every((k) => k.tagName === kids[0].tagName);
}

// Walk down through wrappers until we reach blocks worth animating
function collect(el, out, depth) {
  if (!(el instanceof HTMLElement)) return;
  const kids = Array.from(el.children).filter((k) => k instanceof HTMLElement);
  const display = getComputedStyle(el).display;
  const isWrapper =
    el.tagName === 'SECTION' ||
    (el.tagName === 'DIV' && (depth === 0 || display === 'grid')) ||
    (el.tagName === 'DIV' && isRepeatedList(kids));

  if (isWrapper && kids.length && depth < 4) kids.forEach((k) => collect(k, out, depth + 1));
  else out.push(el);
}

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.querySelector('main > div');
    if (!root) return;

    const targets = [];
    Array.from(root.children).forEach((k) => collect(k, targets, 0));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -6% 0px' }
    );

    const perParent = new Map();
    targets.forEach((el) => {
      // Leave the first screen alone, and anything that already has its own animation
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) return;
      if (getComputedStyle(el).animationName !== 'none') return;

      const n = perParent.get(el.parentElement) ?? 0;
      perParent.set(el.parentElement, n + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(n, 5) * 80}ms`);
      el.setAttribute('data-reveal', '');
      io.observe(el);
    });

    return () => io.disconnect();
  }, [pathname]);

  return null;
}
