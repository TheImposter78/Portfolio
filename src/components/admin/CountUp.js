'use client';

import { useEffect, useRef, useState } from 'react';
import a from './admin.module.css';

export default function CountUp({
  value = 0,
  duration = 750,
}) {
  const target = Number.isFinite(Number(value))
    ? Math.max(0, Math.round(Number(value)))
    : 0;

  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const startValue = shownRef.current;

    if (startValue === target) return;

    if (reduceMotion || duration <= 0) {
      shownRef.current = target;
      setShown(target);
      return;
    }

    let frame;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;

      const progress = Math.min(
        Math.max(elapsed / duration, 0),
        1
      );

      // Smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);

      const nextValue = Math.round(
        startValue + (target - startValue) * eased
      );

      // Update only when the displayed number changes
      if (nextValue !== shownRef.current) {
        shownRef.current = nextValue;
        setShown(nextValue);
      }

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  const digits = String(shown).split('');

  return (
    <span className={a.odometer}>
      <span className={a.srOnly}>
        {target}
      </span>

      <span
        className={a.odometerDigits}
        aria-hidden="true"
      >
        {digits.map((digit, index) => (
          <span
            className={a.digitWindow}
            key={digits.length - index}
          >
            <span
              className={a.digitStrip}
              style={{
                transform: `translateY(-${Number(digit) * 10}%)`,
              }}
            >
              {Array.from(
                { length: 10 },
                (_, number) => (
                  <span key={number}>
                    {number}
                  </span>
                )
              )}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}