'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useChatActions } from './ChatActionsContext';

const easeOut = [0.23, 1, 0.32, 1] as const;

export const SUGGESTIONS = [
  'Which one should I start with?',
  'What would all of these cost per month?',
  'What can I set up this week?',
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
          className="px-3.5 py-2 rounded-full border border-primary bg-primary text-sm text-secondary hover:text-primary hover:border-secondary active:scale-[0.97] transition-[transform,color,border-color] duration-160 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {suggestion}
        </button>
      ))}
    </motion.div>
  );
}
