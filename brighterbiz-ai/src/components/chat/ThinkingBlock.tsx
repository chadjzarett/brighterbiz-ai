'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const easeOut = [0.23, 1, 0.32, 1] as const;

interface ThinkingBlockProps {
  steps: string[];
  isActive: boolean;
  startedAt?: number;
}

export function ThinkingBlock({ steps, isActive, startedAt }: ThinkingBlockProps) {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(isActive);
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    if (isActive) {
      setExpanded(true);
      return;
    }
    if (startedAt) {
      setDuration(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
    }
    setExpanded(false);
  }, [isActive, startedAt]);

  const label = isActive
    ? 'Thinking…'
    : duration
      ? `Thought for ${duration}s`
      : 'Thought it through';

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        disabled={isActive}
        aria-expanded={expanded}
        className="group inline-flex items-center gap-1.5 text-sm font-medium cursor-pointer disabled:cursor-default"
      >
        <span className={isActive ? 'text-shimmer' : 'text-secondary group-hover:text-primary transition-colors duration-160'}>
          {label}
        </span>
        {!isActive && (
          <ChevronDown
            className={`w-3.5 h-3.5 text-tertiary transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence initial={false}>
        {expanded && steps.length > 0 && (
          <motion.ol
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: easeOut }}
            className="mt-2.5 ml-1 pl-4 border-l border-primary space-y-1.5 overflow-hidden"
          >
            {steps.map((step, index) => (
              <motion.li
                key={index}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: easeOut }}
                className="text-sm text-secondary leading-relaxed"
              >
                {step}
              </motion.li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}
