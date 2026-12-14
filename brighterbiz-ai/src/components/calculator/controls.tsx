'use client';

import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FieldLabel({
  children,
  hint,
  htmlFor,
  className,
}: {
  children: React.ReactNode;
  hint?: string;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <div className={cn('mb-2', className)}>
      <label htmlFor={htmlFor} className="text-[15px] font-medium tracking-[-0.01em] text-primary">
        {children}
      </label>
      {hint && <p className="mt-0.5 text-[13px] leading-snug text-secondary">{hint}</p>}
    </div>
  );
}

type Option<T extends string> = { value: T; label: string };

export function Segmented<T extends string>({
  legend,
  hint,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  hint?: string;
  name: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-medium tracking-[-0.01em] text-primary">{legend}</legend>
      {hint && <p className="-mt-1.5 mb-2 text-[13px] leading-snug text-secondary">{hint}</p>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map((option) => (
          <label key={option.value} className="relative">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex h-10 cursor-pointer items-center justify-center rounded-xl border border-primary bg-primary px-3 text-center text-[14px] text-secondary',
                'transition-[background-color,border-color,color,transform] duration-160 active:scale-[0.98]',
                '[@media(hover:hover)_and_(pointer:fine)]:hover:border-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-primary',
                'peer-checked:border-emerald-600/40 peer-checked:bg-emerald-50 peer-checked:font-medium peer-checked:text-emerald-900',
                'dark:peer-checked:border-emerald-400/40 dark:peer-checked:bg-emerald-500/15 dark:peer-checked:text-emerald-100',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600/40 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[rgb(var(--color-bg-primary))]'
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-primary bg-primary pl-3.5 pr-10 text-[15px] text-primary transition-colors duration-160 hover:border-secondary focus-visible:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/25"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-tertiary" />
      </div>
    </div>
  );
}

export function RangeField({
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col">
      <div className="mb-1 flex flex-1 items-start justify-between gap-4">
        <FieldLabel htmlFor={id} hint={hint} className="mb-0">
          {label}
        </FieldLabel>
        <output htmlFor={id} className="shrink-0 pt-px text-[15px] font-medium tabular-nums text-primary">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="calc-range w-full"
        style={{ '--range-fill': `${percent}%` } as React.CSSProperties}
      />
    </div>
  );
}

export function StepIndicator({ step, labels }: { step: number; labels: string[] }) {
  return (
    <div>
      <p className="text-[13px] text-tertiary">
        Step {step + 1} of {labels.length} <span aria-hidden>·</span>{' '}
        <span className="text-secondary">{labels[step]}</span>
      </p>
      <div className="mt-2.5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }} aria-hidden>
        {labels.map((label, index) => (
          <span
            key={label}
            className={cn(
              'h-1 rounded-full transition-colors duration-300',
              index <= step ? 'bg-zinc-900 dark:bg-zinc-100' : 'bg-zinc-950/10 dark:bg-white/10'
            )}
          />
        ))}
      </div>
    </div>
  );
}
