'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarCheck,
  Check,
  Clock,
  Lightbulb,
  Share2,
} from 'lucide-react';

const CYCLE_MS = 8000;
const PLAY_MS = 3200;
const FADE_START_MS = 7000;

const BAKERY =
  'I own a neighborhood bakery in Portland. Slow days waste dough, and I never have time to post.';
const SAMPLE_NAME = 'Maya Chen';
const SAMPLE_EMAIL = 'maya@bakery.com';

const steps = [
  {
    n: '01',
    title: 'Describe your business',
    description: 'Plain English. What you do, and what eats your time. One sentence is enough.',
    frame: 'composer' as const,
  },
  {
    n: '02',
    title: 'See the gaps, then the ideas',
    description:
      'A short look at what\u2019s already public, then four ideas for that business, with hours back and a savings estimate.',
    frame: 'plan' as const,
  },
  {
    n: '03',
    title: 'Request a follow-up',
    description: 'When you want it set up, leave your name and email. We\u2019ll follow up to find a time.',
    frame: 'consult' as const,
  },
];

type DemoFrame = {
  typed: number;
  sendSettled: boolean;
  showLookup: boolean;
  showFindings: boolean;
  cards: 0 | 1 | 2;
  showBar: boolean;
  showForm: boolean;
  name: number;
  email: number;
  sent: boolean;
  confirmed: boolean;
  opacity: number;
};

function sliceCount(text: string, start: number, end: number, t: number) {
  if (t <= start) return 0;
  if (t >= end) return text.length;
  return Math.floor(((t - start) / (end - start)) * text.length);
}

function frameAt(ms: number): DemoFrame {
  const t = ((ms % CYCLE_MS) + CYCLE_MS) % CYCLE_MS;
  const play = Math.min(t, PLAY_MS);
  const opacity = t <= FADE_START_MS ? 1 : Math.max(0, 1 - (t - FADE_START_MS) / (CYCLE_MS - FADE_START_MS));

  return {
    typed: sliceCount(BAKERY, 180, 2500, play),
    sendSettled: play >= 2680,
    showLookup: play >= 80 && play < 780,
    showFindings: play >= 780,
    cards: play >= 2300 ? 2 : play >= 1600 ? 1 : 0,
    showBar: play >= 40,
    showForm: play >= 900,
    name: sliceCount(SAMPLE_NAME, 980, 1680, play),
    email: sliceCount(SAMPLE_EMAIL, 1680, 2620, play),
    sent: play >= 2860,
    confirmed: play >= 3040,
    opacity,
  };
}

const FINISHED = frameAt(PLAY_MS);

function sameFrame(a: DemoFrame, b: DemoFrame) {
  return (
    a.typed === b.typed &&
    a.sendSettled === b.sendSettled &&
    a.showLookup === b.showLookup &&
    a.showFindings === b.showFindings &&
    a.cards === b.cards &&
    a.showBar === b.showBar &&
    a.showForm === b.showForm &&
    a.name === b.name &&
    a.email === b.email &&
    a.sent === b.sent &&
    a.confirmed === b.confirmed &&
    Math.abs(a.opacity - b.opacity) < 0.04
  );
}

function usePrefersReducedMotion() {
  const [prefers, setPrefers] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefers(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return prefers;
}

function useDemoClock(reduceMotion: boolean) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<DemoFrame>(reduceMotion ? FINISHED : frameAt(0));

  useEffect(() => {
    if (reduceMotion) {
      setFrame(FINISHED);
      return;
    }

    const node = rootRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    let inView = rect.top < window.innerHeight && rect.bottom > 0;
    let elapsed = 0;
    let last: number | null = null;
    let raf = 0;
    let current = frameAt(0);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!inView || document.visibilityState === 'hidden') {
        last = null;
        return;
      }
      if (last == null) {
        last = now;
        return;
      }
      elapsed = (elapsed + (now - last)) % CYCLE_MS;
      last = now;
      const next = frameAt(elapsed);
      if (!sameFrame(current, next)) {
        current = next;
        setFrame(next);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduceMotion]);

  return { rootRef, frame: reduceMotion ? FINISHED : frame };
}

export function HowItWorks() {
  const reduceMotion = usePrefersReducedMotion();
  const { rootRef, frame } = useDemoClock(reduceMotion);

  return (
    <div ref={rootRef}>
      <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-6 lg:gap-8">
        {steps.map((step) => (
          <div key={step.n}>
            <div
              aria-hidden="true"
              className="mb-6 h-[16.5rem] overflow-hidden rounded-xl border border-primary bg-primary p-3 sm:p-3.5 shadow-[var(--highlight-hairline),var(--elevate-lg)]"
              style={{ opacity: frame.opacity }}
            >
              {step.frame === 'composer' && <ComposerFrame frame={frame} />}
              {step.frame === 'plan' && <PlanFrame frame={frame} />}
              {step.frame === 'consult' && <ConsultFrame frame={frame} />}
            </div>
            <p className="text-xs tabular-nums text-tertiary mb-2">{step.n}</p>
            <h3 className="text-base sm:text-[1.05rem] font-semibold text-primary mb-2 font-display tracking-[-0.02em] leading-snug">
              {step.title}
            </h3>
            <p className="text-secondary text-sm leading-relaxed">{step.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComposerFrame({ frame }: { frame: DemoFrame }) {
  const typed = BAKERY.slice(0, frame.typed);
  const writing = frame.typed > 0 && frame.typed < BAKERY.length;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-start gap-2 px-0.5">
        <span className="w-6 h-6 rounded-full bg-zinc-950 dark:bg-zinc-100 flex items-center justify-center shrink-0">
          <Lightbulb className="w-3 h-3 text-white dark:text-zinc-950" aria-hidden="true" />
        </span>
        <p className="pt-0.5 text-[13px] font-medium leading-snug text-primary">
          What&apos;s your business?
        </p>
      </div>
      <div className="mt-auto surface-card rounded-[22px] flex items-end gap-1.5 pl-3.5 pr-1.5 py-1.5">
        <p className="flex-1 min-w-0 py-1.5 text-[13px] leading-5 text-primary">
          {typed ? (
            typed
          ) : (
            <span className="text-tertiary">Describe your business…</span>
          )}
          {writing && (
            <span className="inline-block w-px h-[1em] ml-0.5 align-[-2px] bg-primary status-pulse" />
          )}
        </p>
        <span
          className={`mb-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 transition-[transform,opacity] duration-200 ${
            frame.sendSettled ? 'scale-100 opacity-100' : 'scale-95 opacity-30'
          }`}
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function PlanFrame({ frame }: { frame: DemoFrame }) {
  return (
    <div className="h-full flex flex-col gap-2.5 overflow-hidden">
      {frame.showLookup && (
        <p className="text-xs font-medium text-shimmer">Looking up the business.</p>
      )}
      {frame.showFindings && (
        <div>
          <p className="text-[12px] text-primary leading-snug">
            A neighborhood bakery with a public menu and weekend hours.
          </p>
          <p className="mt-1.5 text-[11px] text-secondary leading-snug">
            <span className="font-medium text-primary">Already in place. </span>
            A menu and posted hours.
          </p>
          <p className="mt-1 text-[11px] text-secondary leading-snug">
            <span className="font-medium text-primary">Missing. </span>
            A way to cut waste on slow days, and time to post.
          </p>
        </div>
      )}
      {frame.cards > 0 && (
        <div className="grid grid-cols-2 gap-1.5 mt-auto">
          <MiniCard
            icon={<BarChart3 className="w-3 h-3" aria-hidden="true" />}
            title="Inventory forecasting"
            category="Analytics"
            categoryClass="bg-sky-500/10 text-sky-800 dark:text-sky-300"
            hours="About 3 hrs a week"
            impact="About $200 a month less waste"
          />
          {frame.cards > 1 && (
            <MiniCard
              icon={<Share2 className="w-3 h-3" aria-hidden="true" />}
              title="Caption drafts"
              category="Marketing"
              categoryClass="bg-amber-500/10 text-amber-800 dark:text-amber-300"
              hours="About 2 hrs a week"
              impact="A few posts a week"
            />
          )}
        </div>
      )}
    </div>
  );
}

function MiniCard({
  icon,
  title,
  category,
  categoryClass,
  hours,
  impact,
}: {
  icon: ReactNode;
  title: string;
  category: string;
  categoryClass: string;
  hours: string;
  impact: string;
}) {
  return (
    <div className="rounded-lg border border-primary bg-secondary px-2 py-2 min-w-0 shadow-[var(--highlight-hairline),var(--elevate-sm)]">
      <div className="flex items-start justify-between gap-1 mb-1.5">
        <span className="w-5 h-5 rounded-md bg-accent/10 text-accent flex items-center justify-center shrink-0">
          {icon}
        </span>
        <span className={`shrink-0 px-1 py-0.5 rounded text-[9px] font-medium ${categoryClass}`}>
          {category}
        </span>
      </div>
      <p className="text-[11px] font-semibold text-primary leading-tight mb-1.5">{title}</p>
      <p className="inline-flex items-center gap-1 text-[10px] text-primary font-medium leading-tight">
        <Clock className="w-2.5 h-2.5 text-tertiary shrink-0" aria-hidden="true" />
        {hours}
      </p>
      <p className="text-[10px] font-medium text-primary leading-tight mt-0.5">{impact}</p>
    </div>
  );
}

function ConsultFrame({ frame }: { frame: DemoFrame }) {
  return (
    <div className="h-full flex flex-col gap-2 overflow-hidden">
      {frame.showBar && (
        <div className="rounded-lg bg-zinc-950 dark:bg-zinc-100 px-2.5 py-2.5 flex items-center gap-2 shadow-[var(--elevate-md)]">
          <span className="w-7 h-7 rounded-md bg-white/10 dark:bg-zinc-950/10 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-3.5 h-3.5 text-white dark:text-zinc-950" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-white dark:text-zinc-950 leading-tight">
              Want help putting this plan in place?
            </p>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-600 mt-0.5 leading-tight">
              Free consult. No commitment.
            </p>
          </div>
        </div>
      )}

      {frame.showForm && !frame.confirmed && (
        <div className="rounded-lg border border-primary bg-secondary px-2.5 py-2.5 space-y-1.5 shadow-[var(--highlight-hairline),var(--elevate-sm)]">
          <Field label="Name" value={SAMPLE_NAME.slice(0, frame.name)} />
          <Field label="Email" value={SAMPLE_EMAIL.slice(0, frame.email)} />
          <div
            className={`mt-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold ${
              frame.sent
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-zinc-950/80 text-white dark:bg-zinc-100/80 dark:text-zinc-950'
            }`}
          >
            {frame.sent ? 'Sending…' : 'Request a free consult'}
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </div>
        </div>
      )}

      {frame.confirmed && (
        <div className="rounded-lg border border-primary bg-secondary px-2.5 py-2.5 flex items-start gap-2 shadow-[var(--highlight-hairline),var(--elevate-sm)]">
          <Check className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-[11px] text-primary leading-snug">
            Request sent. We&apos;ll follow up to find a time.
          </p>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-tertiary mb-0.5">{label}</p>
      <p className="h-6 rounded-md border border-primary bg-primary px-2 flex items-center text-[11px] text-primary truncate">
        {value || <span className="text-tertiary"> </span>}
      </p>
    </div>
  );
}
