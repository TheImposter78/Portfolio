'use client';

import { useEffect, useState } from 'react';
import a from './admin.module.css';

export default function CountUp({ value = 0, duration = 950 }) {
  const [shown, setShown] = useState(0);
  const target = Number.isFinite(Number(value)) ? Math.max(0, Math.round(Number(value))) : 0;

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || duration <= 0) {
      setShown(target);
      return undefined;
    }

    let raf;
    const start = performance.now();
    let lastUpdate = 0;
    const tick = (t) => {
      const p = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      if (p === 1 || t - lastUpdate >= 42) {
        setShown(Math.round(target * eased));
        lastUpdate = t;
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  const digits = String(shown);

  return (
    <span className={a.odometer} aria-label={digits}>
      <span className={a.srOnly}>{digits}</span>
      <span className={a.odometerDigits} aria-hidden="true">
        {digits.split('').map((digit, index) => (
          <span className={a.digitWindow} key={`${index}-${digits.length}`}>
            <span className={a.digitStrip} style={{ transform: `translateY(-${Number(digit) * 10}%)` }}>
              {Array.from({ length: 10 }, (_, number) => (
                <span key={number}>{number}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
