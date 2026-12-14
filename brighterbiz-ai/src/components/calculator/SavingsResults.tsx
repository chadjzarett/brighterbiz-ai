'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, PencilLine, RotateCcw, Sparkles } from 'lucide-react';
import { AREAS, INDUSTRIES } from '@/lib/calculator-constants';
import {
  buildBusinessDescription,
  formatHours,
  formatMoney,
  formatPayback,
} from '@/lib/calculator-engine';
import type { AreaResult, CalculatorInputs, SavingsAnalysis, SavingsResult } from '@/lib/calculator-types';
import { cn } from '@/lib/utils';

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; data: SavingsAnalysis }
  | { status: 'error'; message: string };

const panel = 'rounded-2xl border border-primary bg-primary shadow-[var(--highlight-hairline),var(--elevate-sm)]';
const easeOut = [0.23, 1, 0.32, 1] as const;

function CountUp({ value, format }: { value: number; format: (value: number) => string }) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: setDisplay,
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return <>{format(display)}</>;
}

function Metric({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-primary py-3 first:border-t-0 sm:block sm:border-l sm:border-t-0 sm:px-5 sm:py-0 sm:first:border-l-0 sm:first:pl-0">
      <div>
        <p className="text-[13px] text-secondary">{label}</p>
        {note && <p className="mt-0.5 text-[12px] leading-snug text-tertiary sm:hidden">{note}</p>}
      </div>
      <p className="shrink-0 text-xl font-semibold tabular-nums tracking-[-0.02em] text-primary sm:mt-1 sm:text-[1.5rem]">
        {value}
      </p>
      {note && <p className="mt-0.5 hidden text-[12px] leading-snug text-tertiary sm:block">{note}</p>}
    </div>
  );
}

function Shimmer({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className={cn('skeleton-shimmer h-3 rounded-full', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}

function AreaCard({
  area,
  insight,
  analysis,
}: {
  area: AreaResult;
  insight?: SavingsAnalysis['areaInsights'][number];
  analysis: AnalysisState;
}) {
  const info = AREAS[area.area];
  return (
    <article className={cn(panel, 'flex flex-col p-5 sm:p-6')}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-base font-semibold tracking-[-0.02em] text-primary">{info.label}</h4>
        <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[12px] font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
          {formatMoney(area.annualNetSavings)}/yr
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-[13px]">
        <div>
          <dt className="text-tertiary">Now</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-primary">{area.hoursPerWeek} hrs/wk</dd>
        </div>
        <div>
          <dt className="text-tertiary">Saved</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-primary">{formatHours(area.weeklyHoursSaved)} hrs/wk</dd>
        </div>
        <div>
          <dt className="text-tertiary">Tool cost</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-primary">~{formatMoney(area.monthlyToolCost)}/mo</dd>
        </div>
      </dl>

      <div className="mt-4 border-t border-primary pt-4">
        {analysis.status === 'loading' && <Shimmer />}
        {analysis.status === 'done' && insight && (
          <div>
            <p className="text-[13px] font-medium text-primary">{insight.headline}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-secondary">{insight.insight}</p>
          </div>
        )}
        {(analysis.status !== 'loading' && !(analysis.status === 'done' && insight)) && (
          <p className="text-[14px] leading-relaxed text-secondary">{info.aiHandles}</p>
        )}
      </div>
    </article>
  );
}

export function SavingsResults({
  inputs,
  result,
  analysis,
  onRetry,
  onEdit,
  onConsult,
}: {
  inputs: CalculatorInputs;
  result: SavingsResult;
  analysis: AnalysisState;
  onRetry: () => void;
  onEdit: () => void;
  onConsult: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const solo = inputs.teamSize === '1-5';
  const worthItAreas = result.areas.filter((area) => area.monthlyNetSavings > 0);
  const waitAreas = result.areas.filter((area) => area.monthlyNetSavings <= 0);
  const reveal = {
    hidden: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeOut } },
  };
  const positive = result.annualNetSavings > 0;
  const maxAnnual = Math.max(...result.areas.map((area) => area.annualNetSavings), 1);
  const insights = analysis.status === 'done' ? analysis.data.areaInsights : [];
  const chatHref = `/results?business=${encodeURIComponent(buildBusinessDescription(inputs, result))}`;

  const hoursMetric = (
    <Metric
      label="Hours back each week"
      value={<CountUp value={result.weeklyHoursSaved} format={formatHours} />}
      note={`Out of ${result.weeklyHoursTotal} hrs/wk today`}
    />
  );

  return (
    <motion.div
      className="space-y-5"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
    >
      <motion.section
        variants={reveal}
        className={cn(
          panel,
          'bg-linear-to-b from-emerald-50 to-transparent to-[18rem] p-5 sm:p-7 dark:from-emerald-500/[0.08]'
        )}
        aria-labelledby="savings-heading"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[13px] text-tertiary">
            {INDUSTRIES[inputs.industry].label} · {inputs.teamSize.replace('-', '–')} people · ${inputs.hourlyCost}/hr
          </p>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-[13px] font-medium text-secondary transition-[border-color,color,transform] duration-160 hover:border-secondary hover:text-primary active:scale-[0.97]"
          >
            <PencilLine className="size-3.5" />
            Edit answers
          </button>
        </div>

        <div className="mt-4">
          <h3 id="savings-heading" className="text-[14px] text-secondary">
            {solo ? 'Time you could get back' : 'Estimated net savings per year'}
          </h3>
          <p className="mt-1.5 text-[2.75rem] font-semibold leading-none tabular-nums tracking-[-0.04em] text-primary sm:text-[3.5rem]">
            {solo ? (
              <>
                <CountUp value={result.weeklyHoursSaved} format={formatHours} />
                <span className="ml-2 text-[1.375rem] font-medium tracking-[-0.02em] text-secondary sm:text-[1.5rem]">
                  hrs a week
                </span>
              </>
            ) : (
              <CountUp value={result.annualNetSavings} format={formatMoney} />
            )}
          </p>
          <p className={cn('mt-2.5 text-[14px]', positive ? 'text-emerald-700 dark:text-emerald-400' : 'text-secondary')}>
            {positive
              ? solo
                ? `Out of ${result.weeklyHoursTotal} hours a week spent on this work today.`
                : `Likely between ${formatMoney(result.annualLow)} and ${formatMoney(result.annualHigh)}, after tool costs.`
              : 'At these hours, tool costs would outweigh the time saved. Try starting with your largest area only.'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 border-y border-primary py-0.5 sm:grid-cols-3 sm:py-4">
          {solo ? (
            <Metric
              label="Net savings per year"
              value={<CountUp value={result.annualNetSavings} format={formatMoney} />}
              note={`Likely ${formatMoney(result.annualLow)}–${formatMoney(result.annualHigh)}`}
            />
          ) : (
            hoursMetric
          )}
          <Metric
            label="Net savings per month"
            value={<CountUp value={result.monthlyNetSavings} format={formatMoney} />}
            note={`After ~${formatMoney(result.monthlyToolCost)}/mo in tools`}
          />
          <Metric
            label="Payback"
            value={formatPayback(result.paybackMonths)}
            note={`On ~${formatMoney(result.setupCost)} one-time setup`}
          />
        </div>

        {result.areas.length > 0 && (
          <div className="mt-5">
            <h4 className="text-[15px] font-semibold tracking-[-0.01em] text-primary">Savings by area</h4>
            <ul className="mt-3 space-y-2">
              {result.areas.map((area, index) => (
                <li key={area.area} className="grid grid-cols-[minmax(0,9.5rem)_1fr_auto] items-center gap-3 sm:grid-cols-[11rem_1fr_6.5rem]">
                  <span className="truncate text-[14px] text-secondary">{AREAS[area.area].label}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-emerald-600/10 dark:bg-emerald-400/10">
                    <motion.span
                      className="block h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                      initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0 round 999px)' }}
                      animate={{
                        clipPath: `inset(0 ${100 - Math.max(0, (area.annualNetSavings / maxAnnual) * 100)}% 0 0 round 999px)`,
                      }}
                      transition={{ duration: 0.7, delay: 0.2 + index * 0.04, ease: easeOut }}
                    />
                  </span>
                  <span className="text-right text-[14px] font-medium tabular-nums text-primary">
                    {area.annualNetSavings > 0 ? `${formatMoney(area.annualNetSavings)}/yr` : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.section>

      <motion.section
        variants={reveal}
        className={cn(panel, 'p-5 sm:p-7')}
        aria-labelledby="analysis-heading"
        aria-busy={analysis.status === 'loading'}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="analysis-heading" className="flex items-center gap-2 text-lg font-semibold tracking-[-0.02em] text-primary">
            <Sparkles className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
            Your AI analysis
          </h3>
          {analysis.status === 'done' && (
            <span className="rounded-full border border-primary px-2.5 py-0.5 text-[12px] text-secondary">
              {analysis.data.confidence} estimate
            </span>
          )}
        </div>

        <div className="mt-4" aria-live="polite">
          {analysis.status === 'loading' && (
            <div>
              <p className="text-shimmer mb-4 inline-block text-[14px]">Writing your analysis. It takes about 10 seconds…</p>
              <Shimmer lines={4} />
            </div>
          )}
          {analysis.status === 'error' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-secondary/70 px-4 py-3">
              <p className="text-[14px] text-secondary">{analysis.message} Your numbers above are unaffected.</p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-primary"
              >
                <RotateCcw className="size-3.5" />
                Retry
              </button>
            </div>
          )}
          {analysis.status === 'done' && (
            <div>
              <div className="max-w-[68ch] space-y-3 text-[15px] leading-relaxed text-secondary">
                {analysis.data.executiveSummary
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
              </div>

              {analysis.data.roadmap.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-[15px] font-semibold tracking-[-0.01em] text-primary">Where to start</h4>
                  <ol className="mt-3.5 grid gap-3 md:grid-cols-3">
                    {analysis.data.roadmap.map((item, index) => (
                      <li key={`${item.phase}-${item.area}`} className="rounded-xl border border-primary p-4">
                        <p className="flex items-center gap-2 text-[12px] tabular-nums text-tertiary">
                          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-600/10 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                            {index + 1}
                          </span>
                          {item.phase} · {item.timeframe}
                        </p>
                        <p className="mt-1.5 text-[15px] font-medium text-primary">{AREAS[item.area].label}</p>
                        <p className="mt-1 text-[13px] leading-relaxed text-secondary">{item.reason}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <p className="mt-5 text-[13px] leading-relaxed text-tertiary">{analysis.data.caveat}</p>
            </div>
          )}
        </div>
      </motion.section>

      {worthItAreas.length > 0 && (
        <motion.section variants={reveal} aria-labelledby="areas-heading">
          <h3 id="areas-heading" className="sr-only">
            Details by area
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {worthItAreas.map((area) => (
              <AreaCard
                key={area.area}
                area={area}
                analysis={analysis}
                insight={insights.find((insight) => insight.area === area.area)}
              />
            ))}
          </div>
        </motion.section>
      )}

      {waitAreas.length > 0 && (
        <motion.section variants={reveal} className={cn(panel, 'p-5 sm:p-6')} aria-labelledby="wait-heading">
          <h3 id="wait-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-primary">
            Not worth it yet
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-secondary">
            At these hours, tool costs outweigh the time saved. Start with the areas above.
          </p>
          <ul className="mt-3">
            {waitAreas.map((area) => (
              <li
                key={area.area}
                className="flex items-baseline justify-between gap-4 border-t border-primary py-2.5 text-[14px] last:pb-0"
              >
                <span className="text-primary">{AREAS[area.area].label}</span>
                <span className="shrink-0 tabular-nums text-tertiary">
                  {area.hoursPerWeek} hrs/wk · ~{formatMoney(area.monthlyToolCost)}/mo in tools
                </span>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.section
        variants={reveal}
        className="rounded-2xl bg-zinc-950 p-6 text-white sm:p-8 dark:bg-zinc-100 dark:text-zinc-950"
      >
        <h3 className="text-xl font-semibold tracking-[-0.02em]">Turn these numbers into a plan</h3>
        <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-white/65 dark:text-zinc-950/65">
          Our free chat looks at your business and suggests what to set up first. If you'd rather talk it through, the consult is free too.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={chatHref}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[15px] font-medium tracking-[-0.01em] text-zinc-950 transition-transform duration-160 hover:-translate-y-px active:scale-[0.98] motion-reduce:transform-none dark:bg-zinc-950 dark:text-white"
          >
            Get a plan for my business
            <ArrowRight className="size-4" />
          </Link>
          <button
            type="button"
            onClick={onConsult}
            className="inline-flex h-11 cursor-pointer items-center rounded-full border border-white/25 px-5 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-160 hover:bg-white/10 dark:border-zinc-950/25 dark:hover:bg-zinc-950/5"
          >
            Talk to us
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}
