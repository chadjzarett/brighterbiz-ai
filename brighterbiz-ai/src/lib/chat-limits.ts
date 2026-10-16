import type { ChatUIMessage } from './chat-tools';

export const MAX_USER_TURNS = 10;
export const MAX_MESSAGE_CHARS = 1000;
const RECENT_MESSAGE_COUNT = 12;

export const TURN_LIMIT_MESSAGE =
  "You've reached the limit for this session. Book a free consult to keep going with an expert, or start a new search.";

export function countUserTurns(messages: Pick<ChatUIMessage, 'role'>[]) {
  return messages.filter((message) => message.role === 'user').length;
}

export function getMessageText(message: ChatUIMessage) {
  return message.parts
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('')
    .trim();
}

function presentsRecommendations(message: ChatUIMessage) {
  return message.parts.some((part) => part.type === 'tool-presentRecommendations');
}

/**
 * Bounds what is sent to the model. Always keeps the business description, the
 * initial plan, and every later card set so swaps and cost questions stay grounded.
 */
export function trimHistory(messages: ChatUIMessage[]) {
  if (messages.length <= RECENT_MESSAGE_COUNT + 2) return messages;
  const recentStart = messages.length - RECENT_MESSAGE_COUNT;
  return messages.filter(
    (message, index) => index < 2 || index >= recentStart || presentsRecommendations(message)
  );
}
