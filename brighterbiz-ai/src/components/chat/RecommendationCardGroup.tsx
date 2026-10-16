'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { isReplaced } from '@/lib/chat-plan';
import { useChatActions } from './ChatActionsContext';
import {
  RecommendationCard,
  RecommendationCardSkeleton,
  isRenderableRecommendation,
} from './RecommendationCard';

const easeOut = [0.23, 1, 0.32, 1] as const;

type PresentRecommendationsPart = Extract<
  ChatUIMessage['parts'][number],
  { type: 'tool-presentRecommendations' }
>;

export function RecommendationCardGroup({ part }: { part: PresentRecommendationsPart }) {
  const reduceMotion = useReducedMotion();
  const { replacedTitles } = useChatActions();

  if (part.state === 'output-error') {
    return (
      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
        Something went wrong while preparing your recommendations.
      </p>
    );
  }

  const isDone = part.state === 'output-available';
  const intro = part.input?.intro;
  const isSwap = Boolean(part.input?.replacesTitle);
  const recommendations = isDone
    ? part.output.recommendations
    : (part.input?.recommendations ?? []).filter(isRenderableRecommendation);
  const expectedCount = isSwap ? 1 : 4;
  const skeletonCount = isDone ? 0 : Math.max(0, expectedCount - recommendations.length);

  return (
    <div className="mb-4">
      {intro && <p className="text-[15px] text-primary leading-relaxed mb-4">{intro}</p>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {recommendations.map((recommendation, index) => (
          <motion.div
            key={index}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: easeOut }}
            className="h-full"
          >
            {recommendation && (
              <RecommendationCard
                recommendation={recommendation}
                showActions={isDone}
                replaced={isDone && isReplaced(replacedTitles, recommendation.title ?? '')}
              />
            )}
          </motion.div>
        ))}
        {Array.from({ length: skeletonCount }, (_, index) => (
          <RecommendationCardSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    </div>
  );
}
