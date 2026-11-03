'use client';

import { actionMessages } from '@/lib/chat-plan';
import {
  getCategoryClass,
  getRecommendationIconStyle,
  type RecommendationInput,
} from '@/lib/recommendations';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useChatActions } from './ChatActionsContext';

export type PartialRecommendation = Omit<
  Partial<RecommendationInput>,
  'assumptions' | 'revenueExamples'
> & {
  assumptions?: Array<string | undefined>;
  revenueExamples?: Array<{ example?: string; outcome?: string } | undefined>;
};

export function isRenderableRecommendation(rec: PartialRecommendation | undefined) {
  return Boolean(rec?.title && rec.category);
}

const actionClass =
  'rounded-full bg-ink px-3 py-1 text-[13px] font-medium text-inverse cursor-pointer transition-opacity duration-160 enabled:hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed';

function RecommendationActions({ title }: { title: string }) {
  const { sendAction, openConsultation, canSend } = useChatActions();

  return (
    <div className="flex flex-wrap items-center gap-2 pt-3">
      <button
        type="button"
        className={actionClass}
        disabled={!canSend}
        onClick={() => sendAction(actionMessages.tellMeMore(title))}
      >
        More info
      </button>
      <button type="button" className={actionClass} onClick={() => openConsultation(title)}>
        Contact us
      </button>
      <button
        type="button"
        className={actionClass}
        disabled={!canSend}
        onClick={() => sendAction(actionMessages.swap(title))}
        aria-label={`Not a fit: swap "${title}" for a different recommendation`}
      >
        Swap
      </button>
    </div>
  );
}

interface RecommendationCardProps {
  recommendation: PartialRecommendation;
  index: number;
  lead?: boolean;
  showActions?: boolean;
  replaced?: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export function RecommendationCard({
  recommendation,
  index,
  lead,
  showActions,
  replaced,
  isOpen,
  onToggle,
}: RecommendationCardProps) {
  const title = recommendation.title ?? '';
  const category = recommendation.category ?? '';
  const { Icon, className: iconClass } = getRecommendationIconStyle({ title, category });
  const example = [
    recommendation.implementationEffort,
    recommendation.estimatedCost,
    recommendation.hoursSaved,
    recommendation.impact,
  ]
    .filter(Boolean)
    .join(' · ');
  const revenueExamples = (recommendation.revenueExamples ?? []).flatMap((item) =>
    item?.example && item.outcome ? [{ example: item.example, outcome: item.outcome }] : []
  );

  return (
    <AccordionItem className={replaced ? 'opacity-55' : ''}>
      <article className="group">
        <AccordionTrigger
          isOpen={isOpen}
          onToggle={onToggle}
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} recommendation ${index}: ${title}${
            revenueExamples.length
              ? `. Monthly revenue opportunity: ${revenueExamples
                  .map((item) => `${item.example}, ${item.outcome}`)
                  .join('. ')}`
              : ''
          }`}
          className="items-start py-4 sm:py-5"
        >
          <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-start justify-between gap-3">
              <span className="font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-primary">
                {index}. {title}
              </span>
              {replaced ? (
                <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-secondary ring-1 ring-[rgb(var(--color-border-primary))]">
                  Swapped out
                </span>
              ) : lead ? (
                <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-600/30 dark:text-emerald-300 dark:ring-emerald-400/40">
                  Start here
                </span>
              ) : (
                category && (
                  <span
                    className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium sm:inline ${getCategoryClass(category)}`}
                  >
                    {category}
                  </span>
                )
              )}
            </span>
            {recommendation.description && (
              <span className="mt-1.5 block text-[15px] font-normal leading-relaxed text-secondary">
                {recommendation.description}
              </span>
            )}
            {revenueExamples.length > 0 && (
              <span className="mt-3 block rounded-2xl bg-emerald-500/10 px-3 py-2.5">
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-300">
                  Monthly revenue opportunity
                </span>
                {revenueExamples.map((item) => (
                  <span
                    key={`${item.example}-${item.outcome}`}
                    className="mt-1.5 flex items-baseline justify-between gap-4 text-[14px] leading-snug"
                  >
                    <span className="min-w-0 font-normal text-secondary">{item.example}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
                      {item.outcome}
                    </span>
                  </span>
                ))}
              </span>
            )}
          </span>
        </AccordionTrigger>

        <AccordionContent isOpen={isOpen} className="ml-10 max-w-none pl-3 sm:ml-12">
          {recommendation.implementationApproach && (
            <p className="text-sm leading-relaxed text-secondary">
              <span className="font-medium text-primary">How it could work:</span>{' '}
              {recommendation.implementationApproach}
            </p>
          )}

          {example && (
            <p className="mt-2 text-sm italic leading-relaxed text-secondary">
              Example: {example}
            </p>
          )}

          {recommendation.validationStep && (
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              <span className="font-medium text-primary">Validate first:</span>{' '}
              {recommendation.validationStep}
            </p>
          )}

          {(recommendation.assumptions?.length || recommendation.oversight) && (
            <details className="mt-2 text-sm text-secondary">
              <summary className="cursor-pointer font-medium text-primary">
                Assumptions & safeguards
              </summary>
              {recommendation.assumptions?.length ? (
                <p className="mt-1.5 leading-relaxed">
                  <span className="font-medium text-primary">Assumes:</span>{' '}
                  {recommendation.assumptions.filter(Boolean).join('; ')}
                </p>
              ) : null}
              {recommendation.oversight && (
                <p className="mt-1 leading-relaxed">
                  <span className="font-medium text-primary">Safeguard:</span>{' '}
                  {recommendation.oversight}
                </p>
              )}
            </details>
          )}

          {showActions && !replaced && <RecommendationActions title={title} />}
        </AccordionContent>
      </article>
    </AccordionItem>
  );
}

export function RecommendationCardSkeleton() {
  return (
    <div className="flex gap-3 border-b border-primary py-5 sm:gap-4" aria-hidden="true">
      <div className="size-8 shrink-0 rounded-full skeleton-shimmer" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/5 skeleton-shimmer rounded" />
        <div className="h-3 w-full skeleton-shimmer rounded" />
        <div className="h-3 w-4/5 skeleton-shimmer rounded" />
      </div>
    </div>
  );
}
