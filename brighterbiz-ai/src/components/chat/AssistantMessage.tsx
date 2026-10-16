'use client';

import { Lightbulb } from 'lucide-react';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { ThinkingBlock } from './ThinkingBlock';
import { RecommendationCardGroup } from './RecommendationCardGroup';
import { MessageMarkdown } from './MessageMarkdown';

type Part = ChatUIMessage['parts'][number];

function isAnswerPart(part: Part) {
  return (
    (part.type === 'text' && part.text.trim().length > 0) ||
    part.type === 'tool-presentRecommendations'
  );
}

interface AssistantMessageProps {
  parts: Part[];
  isActive: boolean;
  startedAt?: number;
  children?: React.ReactNode;
}

export function AssistantMessage({ parts, isActive, startedAt, children }: AssistantMessageProps) {
  const hasThinkPart = parts.some((part) => part.type === 'tool-think');
  const hasAnswer = parts.some(isAnswerPart);

  return (
    <div className="flex gap-3 sm:gap-4">
      <div
        className="w-8 h-8 bg-zinc-950 dark:bg-zinc-100 rounded-full flex items-center justify-center flex-shrink-0"
        aria-hidden="true"
      >
        <Lightbulb className="w-4 h-4 text-white dark:text-zinc-950" />
      </div>
      <div className="flex-1 min-w-0 pt-1" aria-live="polite" aria-busy={isActive}>
        {!hasThinkPart && !hasAnswer && isActive && (
          <ThinkingBlock steps={[]} isActive startedAt={startedAt} />
        )}

        {parts.map((part, index) => {
          switch (part.type) {
            case 'tool-think': {
              const steps = (part.input?.steps ?? []).filter(
                (step): step is string => Boolean(step)
              );
              const answerStarted = parts.slice(index + 1).some(isAnswerPart);
              return (
                <ThinkingBlock
                  key={part.toolCallId}
                  steps={steps}
                  isActive={isActive && !answerStarted}
                  startedAt={startedAt}
                />
              );
            }
            case 'tool-presentRecommendations':
              return <RecommendationCardGroup key={part.toolCallId} part={part} />;
            case 'text':
              return part.text.trim() ? (
                <MessageMarkdown key={index} text={part.text} isStreaming={isActive} />
              ) : null;
            default:
              return null;
          }
        })}

        {children}
      </div>
    </div>
  );
}
