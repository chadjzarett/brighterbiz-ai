'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Share2,
} from 'lucide-react';

const easeOut = [0.23, 1, 0.32, 1] as const;

const steps = [
  {
    n: '01',
    title: 'Describe your business',
    description: 'Plain English. What you do, and what eats your time. One sentence is enough.',
    frame: 'composer' as const,
  },
  {
    n: '02',
    title: 'The chat analyzes and recommends',
    description: 'A short thinking note, then four tools written for that business — with cost, setup time, and difficulty.',
    frame: 'plan' as const,
  },
  {
    n: '03',
    title: 'Get the details, then book the call',
    description: 'Ask for more on any tool. When you want it implemented, book a free 30-minute consult.',
    frame: 'consult' as const,
  },
];

export function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-16 md:space-y-24">
      {steps.map((step, index) => {
        const reversed = index === 1;
        return (
          <motion.div
            key={step.n}
            className="grid md:grid-cols-12 gap-8 md:gap-12 items-center"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4, ease: easeOut }}
          >
            <div className={`md:col-span-5 ${reversed ? 'md:order-2' : ''}`}>
              <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase mb-3">
                Step {step.n}
              </p>
              <h3 className="text-2xl md:text-[1.75rem] font-semibold text-primary mb-3 font-display tracking-[-0.02em] leading-tight">
                {step.title}
              </h3>
              <p className="text-secondary text-sm md:text-base leading-relaxed max-w-[36ch]">
                {step.description}
              </p>
            </div>

            <figure
              className={`md:col-span-7 ${reversed ? 'md:order-1' : ''}`}
              aria-label={step.title}
            >
              <div className="rounded-[1.35rem] border border-primary bg-primary p-3 sm:p-4 shadow-[var(--elevate-lg)]">
                {step.frame === 'composer' && <ComposerStill />}
                {step.frame === 'plan' && <PlanStill />}
                {step.frame === 'consult' && <ConsultStill />}
              </div>
            </figure>
          </motion.div>
        );
      })}
    </div>
  );
}

function ComposerStill() {
  return (
    <div className="rounded-2xl border border-primary bg-secondary p-4 sm:p-5">
      <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-tertiary mb-3">
        Your business
      </p>
      <p className="text-[15px] sm:text-base text-primary leading-relaxed min-h-[4.5rem]">
        I own a neighborhood bakery in Portland. Slow days waste dough, and I never have time to post.
      </p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-tertiary tabular-nums">92 / 500</span>
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950">
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function PlanStill() {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <p className="max-w-[85%] bg-tertiary text-primary rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm leading-relaxed">
          Neighborhood bakery in Portland. Waste on slow days, no time to post.
        </p>
      </div>

      <div>
        <p className="text-sm font-medium text-secondary mb-2">Thought for 4s</p>
        <ol className="ml-1 pl-3 border-l border-primary space-y-1 text-sm text-secondary">
          <li>Waste is a forecasting problem, not a recipe problem.</li>
          <li>Posting only helps if it takes minutes, not an evening.</li>
        </ol>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
        <MiniCard
          icon={<BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />}
          title="Inventory forecasting"
          category="Analytics"
          categoryClass="bg-sky-500/10 text-sky-800 dark:text-sky-300"
          time="2 hrs"
          cost="$20–80/mo"
        />
        <MiniCard
          icon={<Share2 className="w-3.5 h-3.5" aria-hidden="true" />}
          title="Caption drafts"
          category="Marketing"
          categoryClass="bg-amber-500/10 text-amber-800 dark:text-amber-300"
          time="15 min"
          cost="$0–20/mo"
        />
      </div>
      <p className="text-[11px] text-tertiary px-0.5">Two of the four tools in this sample plan.</p>
    </div>
  );
}

function MiniCard({
  icon,
  title,
  category,
  categoryClass,
  time,
  cost,
}: {
  icon: ReactNode;
  title: string;
  category: string;
  categoryClass: string;
  time: string;
  cost: string;
}) {
  return (
    <div className="rounded-xl border border-primary bg-secondary px-3 py-3">
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
            {icon}
          </span>
          <p className="text-sm font-semibold text-primary leading-tight">{title}</p>
        </div>
        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium ${categoryClass}`}>
          {category}
        </span>
      </div>
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-secondary">
        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          Easy
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3 h-3 text-tertiary" aria-hidden="true" />
          <span className="font-medium text-primary">{time}</span>
        </span>
        <span className="font-medium text-primary">{cost}</span>
      </p>
    </div>
  );
}

function ConsultStill() {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <p className="bg-tertiary text-primary rounded-2xl rounded-br-md px-3.5 py-2 text-sm">
          Tell me more about inventory forecasting
        </p>
      </div>
      <p className="text-sm text-secondary leading-relaxed px-0.5">
        Start with last month&apos;s waste log. A simple forecast cuts the overbake before you change the menu.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {['How do I set it up?', 'What does it cost?'].map((label) => (
          <span
            key={label}
            className="inline-flex px-2.5 py-1 rounded-full border border-primary text-[11px] font-medium text-secondary"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="rounded-xl bg-zinc-950 dark:bg-zinc-100 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="w-9 h-9 rounded-lg bg-white/10 dark:bg-zinc-950/10 flex items-center justify-center shrink-0">
          <CalendarCheck className="w-4 h-4 text-white dark:text-zinc-950" aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white dark:text-zinc-950 leading-tight">
            Want help putting this plan in place?
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-600 mt-0.5">
            Free 30-minute consult. No commitment.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white text-xs font-semibold shrink-0">
          Book a free consult
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
