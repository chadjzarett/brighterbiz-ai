'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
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
      className="mt-5"
    >
      <button type="button" onClick={() => openConsultation()} className="ink-pill">
        Request a free consult
        <span className="ink-pill-icon" aria-hidden="true">
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </motion.div>
  );
}
