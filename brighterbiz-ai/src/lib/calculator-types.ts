import { z } from 'zod';
import {
  ADOPTION_LEVELS,
  AREA_IDS,
  HOURLY_COST,
  INDUSTRY_IDS,
  MAX_HOURS_PER_AREA,
  REVENUE_RANGES,
  TEAM_SIZES,
  type AreaId,
} from './calculator-constants';

const hours = z.number().min(0).max(MAX_HOURS_PER_AREA);

export const calculatorInputsSchema = z.object({
  industry: z.enum(INDUSTRY_IDS),
  teamSize: z.enum(TEAM_SIZES),
  revenue: z.enum(REVENUE_RANGES),
  adoption: z.enum(ADOPTION_LEVELS),
  hours: z.object({
    customerService: hours,
    marketing: hours,
    admin: hours,
    sales: hours,
    finance: hours,
    hr: hours,
  }),
  hourlyCost: z.number().min(HOURLY_COST.min).max(HOURLY_COST.max),
});

export type CalculatorInputs = z.infer<typeof calculatorInputsSchema>;

export type AreaResult = {
  area: AreaId;
  hoursPerWeek: number;
  multiplier: number;
  weeklyHoursSaved: number;
  monthlyCurrentCost: number;
  monthlyLaborSaved: number;
  monthlyToolCost: number;
  monthlyNetSavings: number;
  annualNetSavings: number;
  setupCost: number;
};

export type SavingsResult = {
  areas: AreaResult[];
  weeklyHoursTotal: number;
  weeklyHoursSaved: number;
  monthlyToolCost: number;
  monthlyNetSavings: number;
  annualNetSavings: number;
  annualLow: number;
  annualHigh: number;
  setupCost: number;
  paybackMonths: number | null;
};

export const savingsAnalysisSchema = z.object({
  executiveSummary: z
    .string()
    .describe('Two short paragraphs separated by a blank line. Interpret the figures; do not list the totals again.'),
  areaInsights: z
    .array(
      z.object({
        area: z.enum(AREA_IDS),
        headline: z.string().describe('Under 8 words, e.g. "Your biggest quick win"'),
        insight: z
          .string()
          .describe('Two sentences on why AI helps here for this business. Do not repeat the hours or dollar figures.'),
      })
    )
    .describe('One entry per area provided, in the same order'),
  roadmap: z
    .array(
      z.object({
        phase: z.enum(['Start here', 'Next', 'Then']),
        area: z.enum(AREA_IDS),
        reason: z.string().describe('One sentence'),
        timeframe: z.string().describe('e.g. "Weeks 1–2"'),
      })
    )
    .describe('Exactly three steps, one per phase, in order'),
  confidence: z.enum(['Conservative', 'Moderate', 'Aggressive']),
  caveat: z.string().describe('One sentence about what could change these numbers'),
});

export type SavingsAnalysis = z.infer<typeof savingsAnalysisSchema>;
