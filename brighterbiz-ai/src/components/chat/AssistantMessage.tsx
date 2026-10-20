'use client';

import { Lightbulb } from 'lucide-react';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { ThinkingBlock } from './ThinkingBlock';
import { FindingsNote } from './FindingsNote';
import { RecommendationCardGroup } from './RecommendationCardGroup';
import { MessageMarkdown } from './MessageMarkdown';

type Part = ChatUIMessage['parts'][number];

function isAnswerPart(part: Part) {
  return (
    (part.type === 'text' && part.text.trim().length > 0) ||
    part.type === 'tool-presentRecommendations' ||
    part.type === 'tool-presentFindings' ||
    part.type === 'tool-askForDetails'
  );
}

function isPastThinking(part: Part) {
  return isAnswerPart(part) || part.type === 'tool-researchBusiness';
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
      <div className="flex-1 min-w-0 pt-1">
        {!hasThinkPart && !hasAnswer && isActive && (
          <ThinkingBlock steps={[]} isActive startedAt={startedAt} />
        )}

        {parts.map((part, index) => {
          switch (part.type) {
            case 'tool-think': {
              const steps = (part.input?.steps ?? []).filter(
                (step): step is string => Boolean(step)
              );
              const answerStarted = parts.slice(index + 1).some(isPastThinking);
              return (
                <ThinkingBlock
                  key={part.toolCallId}
                  steps={steps}
                  isActive={isActive && !answerStarted}
                  startedAt={startedAt}
                />
              );
            }
            case 'tool-researchBusiness': {
              if (part.state === 'output-available' || part.state === 'output-error') return null;
              return (
                <p key={part.toolCallId} className="text-sm font-medium text-shimmer mb-4">
                  Looking up the business.
                </p>
              );
            }
            case 'tool-presentFindings': {
              const research = parts.find(
                (item) => item.type === 'tool-researchBusiness' && item.state === 'output-available'
              );
              const sources = (research?.output.sources ?? []).flatMap((source) =>
                source?.title && source.url ? [{ title: source.title, url: source.url }] : []
              );
              return (
                <FindingsNote
                  key={part.toolCallId}
                  summary={part.input?.summary}
                  has={part.input?.has}
                  missing={part.input?.missing}
                  found={sources.length > 0}
                  sources={sources}
                />
              );
            }
            case 'tool-askForDetails': {
              const question = part.input?.question?.trim();
              if (!question) return null;
              return (
                <p key={part.toolCallId} className="text-[15px] text-primary leading-relaxed mb-4">
                  {question}
                </p>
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
