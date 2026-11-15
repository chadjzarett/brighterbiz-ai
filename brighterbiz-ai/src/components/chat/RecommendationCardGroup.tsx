'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { actionMessages, isReplaced } from '@/lib/chat-plan';
import { Accordion } from '@/components/ui/accordion';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { OperatingTool, WebsiteOpportunity } from '@/lib/recommendations';
import { useChatActions } from './ChatActionsContext';
import {
  RecommendationCard,
  RecommendationCardSkeleton,
  isRenderableRecommendation,
  type PartialRecommendation,
} from './RecommendationCard';

const easeOut = [0.23, 1, 0.32, 1] as const;

function opportunitiesHeading(count: number, businessName?: string) {
  const name = businessName?.trim() || 'your business';
  if (count <= 0) return `Our top AI opportunities for ${name}`;
  const noun = count === 1 ? 'opportunity' : 'opportunities';
  return `Our top ${count} AI ${noun} for ${name}`;
}

type DigestRow = {
  id: number;
  title: string;
  monthlyCost?: string;
  kpi?: string;
};

function RecommendationDigest({ rows }: { rows: DigestRow[] }) {
  if (rows.length === 0) return null;

  return (
    <div className="mt-6 w-full min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-tertiary">
        At a glance
      </p>
      <Table className="mt-3">
        <TableCaption>
          Monthly costs and revenue examples are planning illustrations, not quotes or guarantees.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Priority</TableHead>
            <TableHead>Initiative</TableHead>
            <TableHead className="text-right">Estimated monthly cost</TableHead>
            <TableHead>Main KPI impacted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.id}</TableCell>
              <TableCell className="font-medium">{row.title}</TableCell>
              <TableCell className="text-right tabular-nums">{row.monthlyCost || '—'}</TableCell>
              <TableCell>{row.kpi || '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const quietActionClass =
  'rounded-full bg-ink px-3 py-1 text-[13px] font-medium text-inverse cursor-pointer transition-opacity duration-160 enabled:hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed';

function OperatingToolCard({ tool }: { tool: OperatingTool }) {
  const { sendAction, openConsultation, canSend } = useChatActions();
  const facts = [
    { label: 'Effort to implement', value: tool.implementationEffort },
    { label: 'Estimated monthly cost', value: tool.monthlyCost },
    { label: 'Main KPI', value: tool.kpi },
  ].filter((item) => item.value);

  return (
    <section className="mt-4 rounded-[1.5rem] border border-primary bg-elevated px-5 py-5 sm:px-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-tertiary">
        Built for how you work
      </p>
      <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-primary">
        {tool.title}
      </h3>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-secondary">{tool.fitsBecause}</p>
      {tool.aiDoes && (
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-secondary">
          <span className="font-medium text-primary">What the AI does. </span>
          {tool.aiDoes}
        </p>
      )}
      {tool.holds.length > 0 && (
        <ul className="mt-4 grid list-none grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {tool.holds.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[14px] leading-snug text-primary">
              <span className="mt-[0.55rem] size-1 shrink-0 rounded-full bg-current text-tertiary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      )}
      {facts.length > 0 && (
        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-primary pt-4 sm:grid-cols-3">
          {facts.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-secondary">{item.label}</dt>
              <dd className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-primary">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {tool.revenueExample?.example && tool.revenueExample.outcome && (
        <div className="mt-4 rounded-2xl bg-emerald-500/10 px-3 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-300">
            Monthly revenue opportunity
          </p>
          <p className="mt-1.5 flex items-baseline justify-between gap-4 text-[14px] leading-snug">
            <span className="min-w-0 text-secondary">{tool.revenueExample.example}</span>
            <span className="shrink-0 font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
              {tool.revenueExample.outcome}
            </span>
          </p>
        </div>
      )}
      {tool.validationStep && (
        <p className="mt-4 text-sm leading-relaxed text-secondary">
          <span className="font-medium text-primary">Before building this. </span>
          {tool.validationStep}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={quietActionClass}
          disabled={!canSend}
          onClick={() => sendAction(actionMessages.tellMeMore(tool.title))}
        >
          More info
        </button>
        <button type="button" className={quietActionClass} onClick={() => openConsultation(tool.title)}>
          Contact us
        </button>
      </div>
    </section>
  );
}

function AdditionalOpportunity({ opportunity }: { opportunity: WebsiteOpportunity }) {
  return (
    <div className="mt-4 rounded-[1.5rem] border border-primary bg-elevated px-5 py-5 sm:px-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-tertiary">
        One additional opportunity
      </p>
      <p className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-primary">
        {opportunity.title}
      </p>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-secondary">
        {opportunity.description}
      </p>
    </div>
  );
}

type PresentRecommendationsPart = Extract<
  ChatUIMessage['parts'][number],
  { type: 'tool-presentRecommendations' }
>;

function PlanSummary({
  recommendations,
}: {
  recommendations: Array<PartialRecommendation | undefined>;
}) {
  const { openConsultation } = useChatActions();
  const lead = recommendations.find((item) => item?.title);
  if (!lead?.title) return null;

  return (
    <div className="mt-3 rounded-[1.5rem] border border-primary bg-elevated px-5 py-5 sm:px-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-tertiary">
        Where to start
      </p>
      <p className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-primary">
        {lead.title}
      </p>
      {(lead.implementationEffort || lead.estimatedCost || lead.hoursSaved || lead.impact) && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {lead.implementationEffort && (
            <div>
              <p className="text-sm text-secondary">Effort to implement</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-primary">
                {lead.implementationEffort}
              </p>
            </div>
          )}
          {lead.estimatedCost && (
            <div>
              <p className="text-sm text-secondary">Estimated cost</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-primary">
                {lead.estimatedCost}
              </p>
            </div>
          )}
          {lead.hoursSaved && (
            <div>
              <p className="text-sm text-secondary">Time back</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-emerald-700 dark:text-emerald-400">
                {lead.hoursSaved}
              </p>
            </div>
          )}
          {lead.impact && (
            <div>
              <p className="text-sm text-secondary">What it could be worth</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-emerald-700 dark:text-emerald-400">
                {lead.impact}
              </p>
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        className="ink-pill mt-5"
        onClick={() => openConsultation(lead.title)}
      >
        Contact us about this
      </button>
    </div>
  );
}

export function RecommendationCardGroup({ part }: { part: PresentRecommendationsPart }) {
  const reduceMotion = useReducedMotion();
  const { replacedTitles, plan, planToolCallId } = useChatActions();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (part.state === 'output-error') {
    return (
      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
        Something went wrong while preparing your recommendations.
      </p>
    );
  }

  const isDone = part.state === 'output-available';
  const intro = part.input?.intro?.trim();
  const isSwap = Boolean(part.input?.replacesTitle?.trim());
  const recommendations = isDone
    ? part.output.recommendations
    : (part.input?.recommendations ?? []).filter(isRenderableRecommendation);
  const expectedCount = isSwap ? 1 : 5;
  const skeletonCount = isDone ? 0 : Math.max(0, expectedCount - recommendations.length);
  const businessName = (isDone ? part.output.businessName : undefined) || part.input?.businessName;
  const operatingTool = isDone ? part.output.operatingTool : undefined;
  const websiteOpportunity = isDone ? part.output.websiteOpportunity : undefined;
  const showDigest = isDone && !isSwap;
  const digestRows =
    showDigest && planToolCallId === part.toolCallId && plan.length > 0
      ? plan
      : recommendations.flatMap((recommendation, index) =>
          recommendation?.title
            ? [
                {
                  id: index + 1,
                  title: recommendation.title,
                  monthlyCost: recommendation.monthlyCost,
                  kpi: recommendation.kpi,
                },
              ]
            : []
        );

  return (
    <div className="mb-2">
      {isSwap && intro && intro !== '.' && (
        <p className="mb-2 text-[15px] leading-relaxed text-primary">{intro}</p>
      )}
      {!isSwap && (
        <h2 className="mb-1 font-display text-[1.35rem] font-semibold leading-snug tracking-[-0.025em] text-primary sm:text-[1.5rem]">
          {opportunitiesHeading(isDone ? recommendations.length : 0, businessName)}
        </h2>
      )}
      <Accordion className="mt-3">
        {recommendations.map((recommendation, index) => (
          <motion.div
            key={index}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: easeOut }}
          >
            {recommendation && (
              <RecommendationCard
                recommendation={recommendation}
                index={index + 1}
                showActions={isDone}
                replaced={isDone && isReplaced(replacedTitles, recommendation.title ?? '')}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex((current) => (current === index ? null : index))}
              />
            )}
          </motion.div>
        ))}
        {Array.from({ length: skeletonCount }, (_, index) => (
          <RecommendationCardSkeleton key={`skeleton-${index}`} />
        ))}
      </Accordion>
      {showDigest && <RecommendationDigest rows={digestRows} />}
      {operatingTool?.title && operatingTool.fitsBecause && operatingTool.holds.length >= 3 && (
        <OperatingToolCard tool={operatingTool} />
      )}
      {websiteOpportunity?.title && websiteOpportunity.description && (
        <AdditionalOpportunity opportunity={websiteOpportunity} />
      )}
      {isDone && !isSwap && (
        <PlanSummary
          recommendations={
            planToolCallId === part.toolCallId && plan.length > 0 ? plan : recommendations
          }
        />
      )}
    </div>
  );
}
