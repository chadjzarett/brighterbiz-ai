'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Lightbulb, Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CALCULATOR_PATH } from '@/lib/calculator-content';
import { cn } from '@/lib/utils';

const easeOut = [0.23, 1, 0.32, 1] as const;

export const SITE_NAV = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#results', label: 'Results' },
  { href: CALCULATOR_PATH, label: 'Savings calculator' },
  { href: '/#faq', label: 'FAQ' },
];

export function SiteHeader({ current }: { current?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50', solid || menuOpen ? 'bg-paper' : 'bg-transparent')}>
      <div className="grid h-[72px] w-full grid-cols-[auto_1fr_auto] items-center px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 active:scale-[0.98] transition-transform duration-160"
          aria-label="BrighterBiz.ai — home"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary bg-zinc-950 dark:bg-zinc-100">
            <Lightbulb className="size-[18px] text-white dark:text-black" />
          </span>
          <span className="text-[1.15rem] font-semibold tracking-tight text-primary">BrighterBiz.ai</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center justify-center gap-8 md:flex">
          {SITE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === current ? 'page' : undefined}
              className={cn(
                'nav-link text-[15px] font-normal tracking-[-0.011em] hover:text-primary',
                item.href === current ? 'text-primary' : 'text-secondary'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="col-start-3 hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link href="/" className="cta-pill cta-pill-lg">
            Try for free
          </Link>
        </div>

        <div className="col-start-3 flex items-center justify-end gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="-mr-2 cursor-pointer rounded-full p-2 text-zinc-950 transition-colors duration-160 hover:bg-zinc-950/5 dark:text-zinc-50 dark:hover:bg-white/10"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: easeOut }}
            className="overflow-hidden md:hidden"
          >
            <nav aria-label="Main" className="flex flex-col px-5 pb-5 sm:px-8 lg:px-10">
              {SITE_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={item.href === current ? 'page' : undefined}
                  className={cn(
                    'py-3 text-[15px] transition-colors duration-160 hover:text-zinc-950 dark:hover:text-zinc-50',
                    item.href === current ? 'text-zinc-950 dark:text-zinc-50' : 'text-zinc-600 dark:text-zinc-400'
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/" onClick={() => setMenuOpen(false)} className="cta-pill cta-pill-lg mt-2 w-full">
                Try for free
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
