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

  const showRail = isActive || (expanded && steps.length > 0);

  return (
    <div className="mb-4 flex gap-2.5">
      {showRail && (
        <div className="flex w-1.5 shrink-0 flex-col items-center pt-[7px]" aria-hidden="true">
          <span
            className={`size-1.5 rounded-full bg-[rgb(var(--color-text-secondary))] ${
              isActive ? 'status-pulse' : 'opacity-40'
            }`}
          />
          {expanded && steps.length > 0 && (
            <span className="mt-1.5 w-px flex-1 bg-[rgb(var(--color-border-primary))]" />
          )}
        </div>
      )}

      <div className="min-w-0">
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
            <motion.ul
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: easeOut }}
              className="mt-1.5 space-y-1 overflow-hidden"
            >
              {steps.map((step, index) => (
                <li key={index} className="text-[13px] leading-relaxed text-tertiary">
                  {step}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
