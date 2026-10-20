'use client';

import { Clock, Shuffle } from 'lucide-react';
import { actionMessages } from '@/lib/chat-plan';
import {
  getCategoryClass,
  getRecommendationIcon,
  type RecommendationInput,
} from '@/lib/recommendations';
import { useChatActions } from './ChatActionsContext';

type PartialRecommendation = Partial<RecommendationInput>;

export function isRenderableRecommendation(rec: PartialRecommendation | undefined) {
  return Boolean(rec?.title && rec.category);
}

const actionButtonClass =
  'card-chip inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

function RecommendationActions({ title }: { title: string }) {
  const { sendAction, openConsultation, canSend } = useChatActions();

  return (
    <div className="flex flex-wrap items-center gap-2 pt-3">
      <button
        type="button"
        className={actionButtonClass}
        disabled={!canSend}
        onClick={() => sendAction(actionMessages.tellMeMore(title))}
      >
        More info
      </button>
      <button
        type="button"
        className={actionButtonClass}
        onClick={() => openConsultation(title)}
      >
        Contact me
      </button>
      <button
        type="button"
        className={`${actionButtonClass} ml-auto`}
        disabled={!canSend}
        onClick={() => sendAction(actionMessages.swap(title))}
        aria-label={`Not a fit: swap "${title}" for a different recommendation`}
      >
        <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
        Swap
      </button>
    </div>
  );
}

interface RecommendationCardProps {
  recommendation: PartialRecommendation;
  showActions?: boolean;
  replaced?: boolean;
}

export function RecommendationCard({ recommendation, showActions, replaced }: RecommendationCardProps) {
  const title = recommendation.title ?? '';
  const category = recommendation.category ?? '';
  const Icon = getRecommendationIcon({ title, category });

  return (
    <article
      className={`surface-card rounded-2xl p-5 flex flex-col h-full transition-[border-color,opacity] duration-200 ${
        replaced ? 'opacity-55' : 'hover:border-secondary'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 bg-accent/10 rounded-xl flex items-center justify-center text-accent flex-shrink-0">
            <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-primary leading-tight font-display tracking-[-0.01em]">
            {title}
          </h3>
        </div>
        {replaced ? (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 bg-tertiary text-secondary">
            Swapped out
          </span>
        ) : (
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 ${getCategoryClass(category)}`}
          >
            {category}
          </span>
        )}
      </div>

      <p className="text-sm text-secondary leading-relaxed mb-4 line-clamp-2">
        {recommendation.description}
      </p>

      <div className="mt-auto">
        {(recommendation.hoursSaved || recommendation.impact) && (
          <p className="pt-3 border-t border-primary text-xs font-medium text-primary leading-relaxed">
            {recommendation.hoursSaved && (
              <span className="inline-flex items-center gap-1.5 align-middle">
                <Clock className="w-3.5 h-3.5 text-tertiary shrink-0" aria-hidden="true" />
                {recommendation.hoursSaved}
              </span>
            )}
            {recommendation.hoursSaved && recommendation.impact && (
              <span className="text-tertiary"> · </span>
            )}
            {recommendation.impact}
          </p>
        )}

        {showActions && !replaced && <RecommendationActions title={title} />}
      </div>
    </article>
  );
}

export function RecommendationCardSkeleton() {
  return (
    <div className="surface-card rounded-2xl p-5 space-y-3" aria-hidden="true">
      <div className="flex gap-3 items-center">
        <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
        <div className="h-4 w-1/2 skeleton-shimmer rounded" />
      </div>
      <div className="h-3 w-full skeleton-shimmer rounded" />
      <div className="h-3 w-4/5 skeleton-shimmer rounded" />
      <div className="flex gap-2 pt-1">
        <div className="h-5 w-16 skeleton-shimmer rounded-md" />
        <div className="h-5 w-20 skeleton-shimmer rounded-md" />
      </div>
    </div>
  );
}
