'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  ADOPTION_LABELS,
  ADOPTION_LEVELS,
  AREA_IDS,
  AREAS,
  HOURLY_COST,
  INDUSTRIES,
  INDUSTRY_IDS,
  MAX_HOURS_PER_AREA,
  REVENUE_LABELS,
  REVENUE_RANGES,
  TEAM_SIZES,
  type AreaId,
} from '@/lib/calculator-constants';
import {
  calculateSavings,
  DEFAULT_INPUTS,
  defaultHours,
  inputsFromSearchParams,
} from '@/lib/calculator-engine';
import type { CalculatorInputs, SavingsAnalysis } from '@/lib/calculator-types';
import HomePageConsultationModal from '@/components/HomePageConsultationModal';
import { RangeField, Segmented, SelectField, StepIndicator } from './controls';
import { SavingsResults, type AnalysisState } from './SavingsResults';

const STEP_LABELS = ['Your business', 'Weekly hours'];
const RESULTS_STEP = STEP_LABELS.length;
const easeOut = [0.23, 1, 0.32, 1] as const;
/** Just past the route's maxDuration, so a server error arrives first when there is one. */
const ANALYSIS_TIMEOUT_MS = 62_000;
const ANALYSIS_TIMEOUT = 'timeout';

const dashed = (range: string) => range.replace('-', '–');

export function SavingsCalculator() {
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  const [hoursEdited, setHoursEdited] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [analysis, setAnalysis] = useState<AnalysisState>({ status: 'idle' });
  const [showConsultation, setShowConsultation] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const reduceMotion = useReducedMotion();

  const result = useMemo(() => calculateSavings(inputs), [inputs]);
  const hasHours = AREA_IDS.some((area) => inputs.hours[area] > 0);

  const requestAnalysis = useCallback(async (forInputs: CalculatorInputs) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setAnalysis({ status: 'loading' });
    const timer = setTimeout(() => controller.abort(ANALYSIS_TIMEOUT), ANALYSIS_TIMEOUT_MS);
    try {
      const response = await fetch('/api/savings-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forInputs),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error ?? 'We could not write the analysis.');
      setAnalysis({ status: 'done', data: data as SavingsAnalysis });
    } catch (error) {
      const timedOut = controller.signal.reason === ANALYSIS_TIMEOUT;
      if (controller.signal.aborted && !timedOut) return;
      setAnalysis({
        status: 'error',
        message: timedOut
          ? 'The analysis is taking longer than usual.'
          : error instanceof Error
            ? error.message
            : 'We could not write the analysis.',
      });
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const showResults = useCallback(
    (forInputs: CalculatorInputs) => {
      setDirection(1);
      setStep(RESULTS_STEP);
      requestAnalysis(forInputs);
    },
    [requestAnalysis]
  );

  useEffect(() => {
    const shared = inputsFromSearchParams(new URLSearchParams(window.location.search));
    if (!shared || !AREA_IDS.some((area) => shared.hours[area] > 0)) return;
    setInputs(shared);
    setHoursEdited(true);
    showResults(shared);
    rootRef.current?.scrollIntoView({ block: 'start' });
  }, [showResults]);

  useEffect(() => () => requestRef.current?.abort(), []);

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) rootRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const updateProfile = (patch: Partial<Pick<CalculatorInputs, 'industry' | 'teamSize' | 'revenue' | 'adoption'>>) => {
    setInputs((current) => {
      const next = { ...current, ...patch };
      if (!hoursEdited && (patch.industry || patch.teamSize)) {
        next.hours = defaultHours(next.industry, next.teamSize);
      }
      return next;
    });
  };

  const setAreaHours = (area: AreaId, hours: number) => {
    setHoursEdited(true);
    setInputs((current) => ({ ...current, hours: { ...current.hours, [area]: hours } }));
  };

  const resetHours = () => {
    setHoursEdited(false);
    setInputs((current) => ({ ...current, hours: defaultHours(current.industry, current.teamSize) }));
  };

  const editAnswers = () => {
    requestRef.current?.abort();
    setAnalysis({ status: 'idle' });
    goTo(0);
  };

  const stepVariants = {
    enter: (dir: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: 12 * dir }),
    center: { opacity: 1, x: 0, transition: { duration: 0.2, ease: easeOut } },
    exit: (dir: number) => ({
      ...(reduceMotion ? { opacity: 0 } : { opacity: 0, x: -8 * dir }),
      transition: { duration: 0.12, ease: easeOut },
    }),
  };

  return (
    <div ref={rootRef} id="calculator" className="scroll-mt-24">
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        {step < RESULTS_STEP ? (
          <motion.div
            key={`step-${step}`}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="rounded-2xl border border-primary bg-primary p-5 shadow-[var(--highlight-hairline),var(--elevate-sm)] sm:p-7"
          >
            <StepIndicator step={step} labels={STEP_LABELS} />

            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                if (step < RESULTS_STEP - 1) goTo(step + 1);
                else if (hasHours) showResults(inputs);
              }}
            >
              {step === 0 && (
                <div className="space-y-5">
                  <SelectField
                    label="Industry"
                    value={inputs.industry}
                    options={INDUSTRY_IDS.map((id) => ({ value: id, label: INDUSTRIES[id].label }))}
                    onChange={(industry) => updateProfile({ industry })}
                  />
                  <Segmented
                    legend="Team size"
                    name="teamSize"
                    value={inputs.teamSize}
                    options={TEAM_SIZES.map((size) => ({ value: size, label: `${dashed(size)} people` }))}
                    onChange={(teamSize) => updateProfile({ teamSize })}
                  />
                  <Segmented
                    legend="Monthly revenue"
                    hint="Used to tailor the AI analysis. It doesn't change the numbers."
                    name="revenue"
                    value={inputs.revenue}
                    options={REVENUE_RANGES.map((range) => ({ value: range, label: REVENUE_LABELS[range] }))}
                    onChange={(revenue) => updateProfile({ revenue })}
                  />
                  <Segmented
                    legend="How much AI do you use today?"
                    hint="We lower the estimate if AI already handles some of this work."
                    name="adoption"
                    value={inputs.adoption}
                    options={ADOPTION_LEVELS.map((level) => ({ value: level, label: ADOPTION_LABELS[level] }))}
                    onChange={(adoption) => updateProfile({ adoption })}
                  />
                  <RangeField
                    label="Average hourly labor cost"
                    hint={`Include payroll taxes and benefits. Not sure? Leave it at $${HOURLY_COST.default}. If you work alone, use what an hour of your time is worth.`}
                    value={inputs.hourlyCost}
                    min={HOURLY_COST.min}
                    max={HOURLY_COST.max}
                    format={(value) => `$${value}/hr`}
                    onChange={(hourlyCost) => setInputs((current) => ({ ...current, hourlyCost }))}
                  />
                </div>
              )}

              {step === 1 && (
                <div>
                  <p className="mb-5 text-[14px] leading-snug text-secondary">
                    Hours your team spends on each every week. We started with estimates for a business like yours (
                    {INDUSTRIES[inputs.industry].label}, {dashed(inputs.teamSize)} people). Adjust them to match.
                  </p>
                  <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                    {AREA_IDS.map((area) => (
                      <RangeField
                        key={area}
                        label={AREAS[area].label}
                        hint={AREAS[area].timeLabel}
                        value={inputs.hours[area]}
                        min={0}
                        max={MAX_HOURS_PER_AREA}
                        format={(value) => `${value} hrs/wk`}
                        onChange={(value) => setAreaHours(area, value)}
                      />
                    ))}
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-primary pt-4">
                    <p className="text-[14px] tabular-nums text-secondary">
                      Total: <span className="font-medium text-primary">{result.weeklyHoursTotal} hours a week</span>
                    </p>
                    {hoursEdited && (
                      <button
                        type="button"
                        onClick={resetHours}
                        className="cursor-pointer text-[13px] font-medium text-secondary underline-offset-4 hover:text-primary hover:underline"
                      >
                        Reset to estimates
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => goTo(step - 1)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-secondary transition-colors duration-160 hover:text-primary"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={step === RESULTS_STEP - 1 && !hasHours}
                  className="cta-pill cta-pill-lg gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {step === RESULTS_STEP - 1 ? 'See my savings' : 'Continue'}
                  <ArrowRight className="size-4" />
                </button>
              </div>
              {step === RESULTS_STEP - 1 && !hasHours && (
                <p className="mt-3 text-right text-[13px] text-tertiary">Add hours to at least one area.</p>
              )}
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: easeOut } }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: easeOut } }}
          >
            <SavingsResults
              inputs={inputs}
              result={result}
              analysis={analysis}
              onRetry={() => requestAnalysis(inputs)}
              onEdit={editAnswers}
              onConsult={() => setShowConsultation(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <HomePageConsultationModal isOpen={showConsultation} onClose={() => setShowConsultation(false)} />
    </div>
  );
}
