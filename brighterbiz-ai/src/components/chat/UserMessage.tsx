'use client';

import { motion, useReducedMotion } from 'framer-motion';

const easeOut = [0.23, 1, 0.32, 1] as const;

interface UserMessageProps {
  text: string;
  caption?: string;
  animateIn?: boolean;
}

export function UserMessage({ text, caption, animateIn = true }: UserMessageProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion || !animateIn ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut }}
      className="flex flex-col items-end"
    >
      {caption && <p className="text-xs text-tertiary mb-1.5 mr-1">{caption}</p>}
      <div className="max-w-[85%] sm:max-w-[75%] bg-tertiary text-primary rounded-2xl rounded-br-md px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words">
        {text}
      </div>
    </motion.div>
  );
}
