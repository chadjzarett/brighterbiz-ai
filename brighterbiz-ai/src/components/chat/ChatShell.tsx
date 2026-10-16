'use client';

import { useEffect, useRef } from 'react';
import type { ChatStatus } from 'ai';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { getMessageText } from '@/lib/chat-limits';
import { useChatActions } from './ChatActionsContext';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';
import { ConsultationCard } from './ConsultationCard';
import { SuggestionChips, SUGGESTIONS } from './SuggestionChips';

/** Height of the sticky composer, so auto-scroll lands content above it. */
const COMPOSER_CLEARANCE_PX = 112;

const FALLBACK_ERROR = 'We could not generate recommendations. Check your connection and try again.';

function getErrorText(error: Error) {
  try {
    const parsed = JSON.parse(error.message);
    if (typeof parsed?.error === 'string') return parsed.error;
  } catch {
    // Not a JSON error body; stream errors arrive as plain user-facing text.
  }
  return error.message || FALLBACK_ERROR;
}

function hasRecommendations(message: ChatUIMessage) {
  return message.parts.some(
    (part) => part.type === 'tool-presentRecommendations' && part.state === 'output-available'
  );
}

function hasDeliveredAnswer(message: ChatUIMessage) {
  return (
    hasRecommendations(message) ||
    message.parts.some((part) => part.type === 'text' && part.text.trim().length > 0)
  );
}

function RetryNotice({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5">
      <p className="text-sm text-secondary mb-3" role="alert">
        {text}
      </p>
      <Button onClick={onRetry} variant="secondary" size="sm" className="rounded-xl">
        <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
        Try again
      </Button>
    </div>
  );
}

interface ChatShellProps {
  messages: ChatUIMessage[];
  status: ChatStatus;
  error?: Error;
  startedAt?: number;
  userCaption?: string;
  onRetry: () => void;
}

export function ChatShell({ messages, status, error, startedAt, userCaption, onRetry }: ChatShellProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const { canSend } = useChatActions();
  const isBusy = status === 'submitted' || status === 'streaming';
  const lastMessage = messages.at(-1);
  const awaitingFirstPart = isBusy && lastMessage?.role === 'user';
  const firstPlanMessageId = messages.find(
    (message) => message.role === 'assistant' && hasRecommendations(message)
  )?.id;
  const showEmptyState =
    status === 'ready' &&
    !firstPlanMessageId &&
    lastMessage?.role === 'assistant' &&
    !hasDeliveredAnswer(lastMessage);
  const askedTexts = new Set(
    messages.filter((message) => message.role === 'user').map(getMessageText)
  );
  const suggestions =
    canSend && !error && firstPlanMessageId
      ? SUGGESTIONS.filter((suggestion) => !askedTexts.has(suggestion))
      : [];

  const previousMessageCount = useRef(messages.length);

  useEffect(() => {
    const end = endRef.current;
    if (!end) return;
    const userJustSent =
      messages.length > previousMessageCount.current && messages.at(-1)?.role === 'user';
    previousMessageCount.current = messages.length;

    if (userJustSent && messages.length > 1) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      end.scrollIntoView({ block: 'end', behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    const distanceBelowViewport =
      end.getBoundingClientRect().bottom + COMPOSER_CLEARANCE_PX - window.innerHeight;
    if (distanceBelowViewport > 0 && distanceBelowViewport < 320) {
      end.scrollIntoView({ block: 'end' });
    }
  }, [messages, status]);

  return (
    <div className="space-y-8">
      {messages.map((message, index) => {
        if (message.role === 'user') {
          return (
            <UserMessage
              key={message.id}
              text={getMessageText(message)}
              caption={index === 0 ? userCaption : undefined}
              animateIn={index > 0}
            />
          );
        }

        const isLast = index === messages.length - 1;
        return (
          <AssistantMessage
            key={message.id}
            parts={message.parts}
            isActive={isLast && isBusy}
            startedAt={isLast ? startedAt : undefined}
          >
            {message.id === firstPlanMessageId && <ConsultationCard />}
            {isLast && <SuggestionChips suggestions={suggestions} />}
            {isLast && showEmptyState && !error && (
              <RetryNotice
                text="I couldn't put together recommendations for that description. Try again, or start a new search with more detail about your industry and challenges."
                onRetry={onRetry}
              />
            )}
          </AssistantMessage>
        );
      })}

      {awaitingFirstPart && <AssistantMessage parts={[]} isActive startedAt={startedAt} />}

      {error && (
        <AssistantMessage parts={[]} isActive={false}>
          <RetryNotice text={getErrorText(error)} onRetry={onRetry} />
        </AssistantMessage>
      )}

      <div ref={endRef} style={{ scrollMarginBottom: COMPOSER_CLEARANCE_PX }} />
    </div>
  );
}
