'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/providers/theme-provider';

const REVEAL_MS = 300;

export function ThemeToggle() {
  const { commitTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const switchRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  const revealTheme = (next: 'light' | 'dark') => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = document.startViewTransition?.bind(document);
    const revealing = document.documentElement.classList.contains('theme-revealing');

    if (!start || reduce || revealing || next === resolvedTheme) {
      commitTheme(next);
      return;
    }

    const rect = switchRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 32;

    const transition = start(() => {
      flushSync(() => {
        document.documentElement.classList.add('theme-revealing');
        commitTheme(next);
      });
    });

    transition.ready.then(() => {
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: REVEAL_MS,
          easing: 'linear',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    });

    const clear = () => document.documentElement.classList.remove('theme-revealing');
    transition.finished.then(clear, clear);
    window.setTimeout(clear, REVEAL_MS + 50);
  };

  return (
    <Switch
      ref={switchRef}
      checked={isDark}
      onCheckedChange={(checked) => revealTheme(checked ? 'dark' : 'light')}
      aria-label="Dark mode"
      disabled={!mounted}
    />
  );
}
