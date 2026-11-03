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
import { readFollowUp, type FollowUpOffer } from '@/lib/chat-plan';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';
import { FollowUpChips } from './FollowUpChips';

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

const CHAT_ASIDE =
  /^(hi|hello|hey|thanks|thank you|ok|okay|sure|yes|no|what|why)[.!?\s]*$/i;

function isChatAside(text: string) {
  const trimmed = text.trim();
  if (CHAT_ASIDE.test(trimmed)) return true;
  return (
    trimmed.length < 180 &&
    /\b(explain|more detail|in detail|what do you mean|clarify)\b/i.test(trimmed)
  );
}

/** Plan copy only while this turn is still assembling the first recommendations. */
function thinkingIntent(messages: ChatUIMessage[], beforeIndex: number): 'plan' | 'reply' {
  const earlier = messages.slice(0, beforeIndex);
  if (earlier.some((message) => message.role === 'assistant' && hasRecommendations(message))) {
    return 'reply';
  }

  const userIndex = earlier.findLastIndex((message) => message.role === 'user');
  if (userIndex <= 0) return 'plan';

  const askedForDetails = earlier.slice(0, userIndex).some(
    (message) =>
      message.role === 'assistant' &&
      message.parts.some((part) => part.type === 'tool-askForDetails')
  );
  if (askedForDetails && isChatAside(getMessageText(earlier[userIndex]))) return 'reply';
  return 'plan';
}

function hasRecommendations(message: ChatUIMessage) {
  return message.parts.some(
    (part) => part.type === 'tool-presentRecommendations' && part.state === 'output-available'
  );
}

function hasAnswerText(message: ChatUIMessage) {
  return message.parts.some((part) => part.type === 'text' && part.text.trim().length > 0);
}

function followUpForMessage(messages: ChatUIMessage[], index: number): FollowUpOffer | null {
  const message = messages[index];
  if (message.role !== 'assistant' || !hasAnswerText(message)) return null;
  const previous = messages[index - 1];
  if (!previous || previous.role !== 'user') return null;
  const offer = readFollowUp(getMessageText(previous));
  if (!offer || offer.kind === 'more-ideas') return offer;

  const askedForMoreIdeas = messages.slice(index + 1).some((item) => {
    if (item.role !== 'user') return false;
    const later = readFollowUp(getMessageText(item));
    return later?.kind === 'more-ideas' && later.title === offer.title;
  });
  return askedForMoreIdeas ? { kind: 'more-ideas', title: offer.title } : offer;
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
  return (
    <MessageScrollerProvider autoScroll={false} defaultScrollPosition="last-anchor">
      <MessageScroller className="h-auto w-full min-h-0 flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent
            aria-busy={isBusy}
            className="mx-auto w-full min-w-0 max-w-[52rem] px-6 py-6 sm:px-8"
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
              const followUp = isLast && isBusy ? null : followUpForMessage(messages, index);
              return (
                <MessageScrollerItem key={message.id} messageId={message.id}>
                  <AssistantMessage
                    parts={message.parts}
                    isActive={isLast && isBusy}
                    startedAt={isLast ? startedAt : undefined}
                    intent={thinkingIntent(messages, index)}
                  >
                    {followUp && <FollowUpChips offer={followUp} />}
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
                <AssistantMessage
                  parts={[]}
                  isActive
                  startedAt={startedAt}
                  intent={thinkingIntent(messages, messages.length)}
                />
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
