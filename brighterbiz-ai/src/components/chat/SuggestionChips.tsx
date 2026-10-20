'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useChatActions } from './ChatActionsContext';

const easeOut = [0.23, 1, 0.32, 1] as const;

export const SUGGESTIONS = [
  'Which should we start with?',
  'What are we missing?',
];

export function SuggestionChips({ suggestions }: { suggestions: string[] }) {
  const reduceMotion = useReducedMotion();
  const { sendAction, canSend } = useChatActions();

  if (suggestions.length === 0) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: easeOut, delay: reduceMotion ? 0 : 0.15 }}
      className="flex flex-wrap gap-2"
      aria-label="Suggested follow-up questions"
    >
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          disabled={!canSend}
          onClick={() => sendAction(suggestion)}
          className="prompt-chip px-3.5 py-2 rounded-full text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {suggestion}
        </button>
      ))}
    </motion.div>
  );
}
