'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { actionMessages, type FollowUpOffer } from '@/lib/chat-plan';
import { useChatActions } from './ChatActionsContext';

const easeOut = [0.23, 1, 0.32, 1] as const;

const primaryClass =
  'rounded-full bg-ink px-3 py-1 text-[13px] font-medium text-inverse cursor-pointer transition-opacity duration-160 enabled:hover:opacity-80';

const secondaryClass =
  'card-chip rounded-full px-3 py-1 text-[13px] font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';

export function FollowUpChips({ offer }: { offer: FollowUpOffer }) {
  const reduceMotion = useReducedMotion();
  const { sendAction, openConsultation, canSend } = useChatActions();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut }}
      className="mt-4 flex flex-wrap items-center gap-2"
    >
      <button type="button" className={primaryClass} onClick={() => openConsultation(offer.title)}>
        Contact us
      </button>
      {offer.kind === 'more-info' && (
        <button
          type="button"
          className={secondaryClass}
          disabled={!canSend}
          onClick={() => sendAction(actionMessages.moreIdeas(offer.title))}
        >
          More ideas
        </button>
      )}
    </motion.div>
  );
}
