'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, Lightbulb } from 'lucide-react';

const easeOut = [0.23, 1, 0.32, 1] as const;

/** `plan` is the first pass that builds recommendations. Later turns are a `reply`. */
export type ThinkingIntent = 'plan' | 'reply';

interface ThinkingBlockProps {
  steps: string[];
  isActive: boolean;
  startedAt?: number;
  intent?: ThinkingIntent;
}

function formatDuration(seconds: number, intent: ThinkingIntent) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  const verb = intent === 'plan' ? 'Worked' : 'Thought';
  if (minutes <= 0) return `${verb} for ${remainder}s`;
  return `${verb} for ${minutes}m ${remainder}s`;
}

function statusLabel(intent: ThinkingIntent, isActive: boolean, duration: number | null) {
  if (isActive) return intent === 'plan' ? 'Working on your plan' : 'Thinking…';
  if (duration) return formatDuration(duration, intent);
  return intent === 'plan' ? 'Worked it through' : 'Thought for a moment';
}

/** Same lightbulb as the header, shown only while a turn is still running. */
function WorkingMark() {
  return (
    <span
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary bg-zinc-950 dark:bg-zinc-100"
      aria-hidden="true"
    >
      <Lightbulb className="size-3.5 text-white dark:text-black" />
    </span>
  );
}

function TypingDots() {
  return (
    <span className="typing-dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function ThinkingBlock({ steps, isActive, startedAt, intent = 'reply' }: ThinkingBlockProps) {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    if (isActive) {
      setExpanded(false);
      return;
    }
    if (startedAt) {
      setDuration(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
    }
  }, [isActive, startedAt]);

  const label = statusLabel(intent, isActive, duration);

  const canExpand = !isActive && steps.length > 0;

  return (
    <div className="mb-5">
      {canExpand ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="group inline-flex items-center gap-1.5 text-sm cursor-pointer"
        >
          <span className="text-secondary group-hover:text-primary transition-colors duration-160">
            {label}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-tertiary transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      ) : isActive ? (
        <div className="flex items-center gap-2.5" role="status" aria-live="polite">
          <WorkingMark />
          <p className="text-sm font-medium text-shimmer">{label}</p>
          <TypingDots />
        </div>
      ) : (
        <p className="text-sm font-medium text-secondary">{label}</p>
      )}

      <AnimatePresence initial={false}>
        {expanded && steps.length > 0 && (
          <motion.ul
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: easeOut }}
            className="mt-2 space-y-1 overflow-hidden"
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
  );
}
