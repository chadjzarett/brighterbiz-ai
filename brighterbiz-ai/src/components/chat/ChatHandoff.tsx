'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { UserMessage } from './UserMessage';
import { ThinkingBlock } from './ThinkingBlock';
import { Lightbulb } from 'lucide-react';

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
              className="flex gap-3 sm:gap-4"
            >
              <div className="w-8 h-8 bg-zinc-950 dark:bg-zinc-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-4 h-4 text-white dark:text-zinc-950" />
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <ThinkingBlock steps={[]} isActive />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
