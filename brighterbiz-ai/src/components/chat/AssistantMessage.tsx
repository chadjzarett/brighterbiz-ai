'use client';

import type { ChatUIMessage } from '@/lib/chat-tools';
import { ThinkingBlock, type ThinkingIntent } from './ThinkingBlock';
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
  return isAnswerPart(part);
}

interface AssistantMessageProps {
  parts: Part[];
  isActive: boolean;
  startedAt?: number;
  intent?: ThinkingIntent;
  children?: React.ReactNode;
}

export function AssistantMessage({
  parts,
  isActive,
  startedAt,
  intent = 'reply',
  children,
}: AssistantMessageProps) {
  const hasThinkPart = parts.some((part) => part.type === 'tool-think');
  const hasAnswer = parts.some(isAnswerPart);

  return (
    <div className="min-w-0">
      {!hasThinkPart && !hasAnswer && isActive && (
        <ThinkingBlock steps={[]} isActive startedAt={startedAt} intent={intent} />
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
                intent={intent}
              />
            );
          }
          case 'tool-researchBusiness':
            return null;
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
              <p key={part.toolCallId} className="text-[15px] text-primary leading-relaxed">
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
  );
}
