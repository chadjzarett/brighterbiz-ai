'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { useChatActions } from './ChatActionsContext';

const easeOut = [0.23, 1, 0.32, 1] as const;

export function ConsultationCard() {
  const reduceMotion = useReducedMotion();
  const { openConsultation } = useChatActions();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut, delay: reduceMotion ? 0 : 0.1 }}
      className="mb-4 rounded-2xl bg-zinc-950 dark:bg-zinc-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
    >
      <div className="w-10 h-10 rounded-xl bg-white/10 dark:bg-zinc-950/10 flex items-center justify-center flex-shrink-0">
        <CalendarCheck className="w-5 h-5 text-white dark:text-zinc-950" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-white dark:text-zinc-950 font-display tracking-[-0.01em]">
          Want help putting this plan in place?
        </p>
        <p className="text-sm text-zinc-400 dark:text-zinc-600 mt-0.5">
          Free consult. We&apos;ll follow up to find a time. No commitment.
        </p>
      </div>
      <button
        type="button"
        onClick={openConsultation}
        className="group/cta inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white text-sm font-semibold hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-160 cursor-pointer shrink-0"
      >
        Request a free consult
        <ArrowRight className="w-4 h-4 group-hover/cta:translate-x-0.5 transition-transform duration-160" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
