'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { UserMessage } from './UserMessage';
import { ThinkingBlock } from './ThinkingBlock';

const easeOut = [0.23, 1, 0.32, 1] as const;

/**
 * Mirrors the first moments of the results chat so the landing page can hand off
 * to it without a visible page change. Layout must match results/page.tsx and AssistantMessage.
 */
export function ChatHandoff({ text }: { text: string | null }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: easeOut }}
          className="fixed inset-0 z-40 bg-secondary"
          aria-hidden="true"
        >
          <div className="mx-auto w-full max-w-[52rem] px-6 sm:px-8 pt-28 md:pt-32 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: easeOut, delay: 0.06 }}
            >
              <UserMessage text={text} animateIn={false} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, ease: easeOut, delay: 0.28 }}
            >
              <ThinkingBlock steps={[]} isActive intent="plan" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
