'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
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
    <SwitchPrimitive.Root
      ref={switchRef}
      checked={isDark}
      onCheckedChange={(checked) => revealTheme(checked ? 'dark' : 'light')}
      aria-label="Dark mode"
      disabled={!mounted}
      className={cn(
        'relative inline-flex !h-7 !min-h-7 w-[52px] !max-w-[52px] shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-160',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'bg-zinc-200 dark:bg-zinc-700',
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none absolute top-1/2 left-0.5 size-[22px] -translate-y-1/2 rounded-full bg-white shadow-sm ring-0 transition-transform duration-160',
          'data-[state=checked]:translate-x-[26px] data-[state=unchecked]:translate-x-0',
        )}
      />
      <span className="pointer-events-none relative z-10 grid size-full grid-cols-2 place-items-center">
        <Sun
          aria-hidden
          strokeWidth={2}
          className="size-3.5 text-zinc-950 dark:text-zinc-400"
        />
        <Moon
          aria-hidden
          strokeWidth={2}
          className="size-3.5 text-zinc-400 dark:text-zinc-950"
        />
      </span>
    </SwitchPrimitive.Root>
  );
}
