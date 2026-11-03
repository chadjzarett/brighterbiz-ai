'use client';

import { createContext, useContext } from 'react';
import type { Recommendation } from '@/lib/recommendations';

interface ChatActions {
  sendAction: (text: string) => void;
  openConsultation: (title?: string) => void;
  canSend: boolean;
  replacedTitles: Set<string>;
  plan: Recommendation[];
  planToolCallId?: string;
}

const ChatActionsContext = createContext<ChatActions | null>(null);

export const ChatActionsProvider = ChatActionsContext.Provider;

export function useChatActions() {
  const actions = useContext(ChatActionsContext);
  if (!actions) throw new Error('useChatActions must be used inside ChatActionsProvider');
  return actions;
}
