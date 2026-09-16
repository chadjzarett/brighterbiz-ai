'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ProgressStep {
  id: string;
  label: string;
  description?: string;
}

interface ProgressTrackerProps {
  steps: ProgressStep[];
  currentStep: number;
  className?: string;
}

export const ProgressTracker = ({ steps, currentStep, className = '' }: ProgressTrackerProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className={`w-full ${className}`} role="list" aria-label="Progress">
      <div className="flex items-start justify-between gap-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1 last:flex-none" role="listitem">
            <div className="flex flex-col items-center min-w-[4.5rem]">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-[background-color,border-color,color] duration-200 ${
                  index < currentStep
                    ? 'bg-zinc-950 dark:bg-zinc-100 border-zinc-950 dark:border-zinc-100 text-white dark:text-zinc-950'
                    : index === currentStep
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'bg-tertiary border-primary text-tertiary'
                }`}
              >
                {index < currentStep ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <span className="text-xs font-bold font-display">{index + 1}</span>
                )}
              </div>
              <div className="mt-2 text-center">
                <p
                  className={`text-xs font-semibold font-display ${
                    index <= currentStep ? 'text-primary' : 'text-tertiary'
                  }`}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-[11px] text-secondary mt-0.5 hidden sm:block max-w-[9rem]">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 mt-4 bg-tertiary overflow-hidden rounded-full">
                <motion.div
                  className="h-full bg-zinc-950 dark:bg-zinc-100 origin-left"
                  initial={false}
                  animate={{ scaleX: index < currentStep ? 1 : 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
                  }
                  style={{ transformOrigin: 'left' }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Honest indeterminate bar — no fake percentages */
export const IndeterminateProgressBar = ({ className = '' }: { className?: string }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`w-full ${className}`}
      role="progressbar"
      aria-label="Generating recommendations"
      aria-valuetext="In progress"
    >
      <div className="w-full bg-tertiary rounded-full h-1.5 overflow-hidden">
        {reduceMotion ? (
          <div className="h-full w-1/3 bg-accent/70 rounded-full" />
        ) : (
          <motion.div
            className="h-full w-1/3 bg-zinc-950 dark:bg-zinc-100 rounded-full"
            animate={{ x: ['-100%', '300%'] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </div>
    </div>
  );
};

/** @deprecated Prefer IndeterminateProgressBar — kept for compatibility */
export const AnimatedProgressBar = ({
  progress,
  className = '',
  showPercentage = false,
}: {
  progress: number;
  className?: string;
  showPercentage?: boolean;
}) => {
  if (progress < 100) {
    return <IndeterminateProgressBar className={className} />;
  }

  return (
    <div className={`w-full ${className}`}>
      <div className="w-full bg-tertiary rounded-full h-1.5 overflow-hidden">
        <div className="h-full w-full bg-zinc-950 dark:bg-zinc-100 rounded-full" />
      </div>
      {showPercentage && (
        <p className="text-sm text-secondary mt-2 text-center font-display font-semibold">
          Ready
        </p>
      )}
    </div>
  );
};
