'use client';

import { useReducedMotion } from 'framer-motion';
import type { ChatStatus } from 'ai';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { getMessageText } from '@/lib/chat-limits';
import { useChatActions } from './ChatActionsContext';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';
import { ConsultationCard } from './ConsultationCard';
import { SuggestionChips, SUGGESTIONS } from './SuggestionChips';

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
    message.parts.some(
      (part) =>
        (part.type === 'text' && part.text.trim().length > 0) ||
        (part.type === 'tool-askForDetails' && part.state === 'output-available')
    )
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
  const reduceMotion = useReducedMotion();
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

  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller className="h-auto w-full min-h-0 flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent
            aria-busy={isBusy}
            className="mx-auto w-full max-w-[52rem] px-6 py-6 sm:px-8"
          >
            {messages.map((message, index) => {
              if (message.role === 'user') {
                return (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor
                  >
                    <UserMessage
                      text={getMessageText(message)}
                      caption={index === 0 ? userCaption : undefined}
                      animateIn={index > 0}
                    />
                  </MessageScrollerItem>
                );
              }

              const isLast = index === messages.length - 1;
              return (
                <MessageScrollerItem key={message.id} messageId={message.id}>
                  <AssistantMessage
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
                </MessageScrollerItem>
              );
            })}

            {awaitingFirstPart && (
              <MessageScrollerItem messageId="pending-assistant">
                <AssistantMessage parts={[]} isActive startedAt={startedAt} />
              </MessageScrollerItem>
            )}

            {error && (
              <MessageScrollerItem messageId="error">
                <AssistantMessage parts={[]} isActive={false}>
                  <RetryNotice text={getErrorText(error)} onRetry={onRetry} />
                </AssistantMessage>
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton behavior={reduceMotion ? 'auto' : 'smooth'} />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
