import {
  ADOPTION_FACTOR,
  AREA_IDS,
  AREAS,
  ESTIMATE_RANGE,
  HOURLY_COST,
  INDUSTRIES,
  MAX_HOURS_PER_AREA,
  MAX_MULTIPLIER,
  REVENUE_LABELS,
  TEAM_COST_SCALE,
  TEAM_HOURS_SCALE,
  WEEKS_PER_MONTH,
  type AreaId,
  type IndustryId,
  type TeamSize,
} from './calculator-constants';
import {
  calculatorInputsSchema,
  type AreaResult,
  type CalculatorInputs,
  type SavingsResult,
} from './calculator-types';

export function defaultHours(industry: IndustryId, teamSize: TeamSize): Record<AreaId, number> {
  const base = INDUSTRIES[industry].hours;
  const scale = TEAM_HOURS_SCALE[teamSize];
  return Object.fromEntries(
    AREA_IDS.map((area) => [area, Math.min(MAX_HOURS_PER_AREA, Math.round(base[area] * scale))])
  ) as Record<AreaId, number>;
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  industry: 'restaurant',
  teamSize: '6-15',
  revenue: '25k-100k',
  adoption: 'none',
  hours: defaultHours('restaurant', '6-15'),
  hourlyCost: HOURLY_COST.default,
};

export function areaMultiplier(area: AreaId, inputs: Pick<CalculatorInputs, 'industry' | 'adoption'>) {
  const fit = INDUSTRIES[inputs.industry].fit?.[area] ?? 1;
  return Math.min(MAX_MULTIPLIER, AREAS[area].baseMultiplier * fit * ADOPTION_FACTOR[inputs.adoption]);
}

export function calculateSavings(inputs: CalculatorInputs): SavingsResult {
  const costScale = TEAM_COST_SCALE[inputs.teamSize];

  const areas: AreaResult[] = AREA_IDS.filter((area) => inputs.hours[area] > 0)
    .map((area) => {
      const hoursPerWeek = inputs.hours[area];
      const multiplier = areaMultiplier(area, inputs);
      const weeklyHoursSaved = hoursPerWeek * multiplier;
      const monthlyCurrentCost = hoursPerWeek * inputs.hourlyCost * WEEKS_PER_MONTH;
      const monthlyLaborSaved = weeklyHoursSaved * inputs.hourlyCost * WEEKS_PER_MONTH;
      const monthlyToolCost = AREAS[area].toolCostPerMonth * costScale;
      const monthlyNetSavings = monthlyLaborSaved - monthlyToolCost;
      return {
        area,
        hoursPerWeek,
        multiplier,
        weeklyHoursSaved,
        monthlyCurrentCost,
        monthlyLaborSaved,
        monthlyToolCost,
        monthlyNetSavings,
        annualNetSavings: monthlyNetSavings * 12,
        setupCost: AREAS[area].setupCost * costScale,
      };
    })
    .sort((a, b) => b.annualNetSavings - a.annualNetSavings);

  const sum = (pick: (area: AreaResult) => number) => areas.reduce((total, area) => total + pick(area), 0);
  const monthlyNetSavings = sum((area) => area.monthlyNetSavings);
  const annualNetSavings = monthlyNetSavings * 12;
  const setupCost = sum((area) => area.setupCost);

  return {
    areas,
    weeklyHoursTotal: sum((area) => area.hoursPerWeek),
    weeklyHoursSaved: sum((area) => area.weeklyHoursSaved),
    monthlyToolCost: sum((area) => area.monthlyToolCost),
    monthlyNetSavings,
    annualNetSavings,
    annualLow: annualNetSavings * ESTIMATE_RANGE.low,
    annualHigh: annualNetSavings * ESTIMATE_RANGE.high,
    setupCost,
    paybackMonths: monthlyNetSavings > 0 ? setupCost / monthlyNetSavings : null,
  };
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** Rounds to a precision that reads as an estimate rather than a quote. */
export function formatMoney(value: number) {
  const step = Math.abs(value) >= 10_000 ? 100 : 10;
  return usd.format(Math.round(value / step) * step);
}

export function formatHours(value: number) {
  return value >= 10 ? Math.round(value).toString() : (Math.round(value * 10) / 10).toString();
}

export function formatPayback(months: number | null) {
  if (months === null) return 'Not yet';
  if (months < 1) return 'Under 1 month';
  if (months > 24) return 'Over 2 years';
  const rounded = Math.round(months * 10) / 10;
  return `${rounded} ${rounded === 1 ? 'month' : 'months'}`;
}

/** Readable query params so a shared link shows what it encodes. */
export function inputsToSearchParams(inputs: CalculatorInputs) {
  return new URLSearchParams({
    industry: inputs.industry,
    team: inputs.teamSize,
    revenue: inputs.revenue,
    ai: inputs.adoption,
    hours: AREA_IDS.map((area) => inputs.hours[area]).join(','),
    rate: String(inputs.hourlyCost),
  });
}

export function inputsFromSearchParams(params: URLSearchParams): CalculatorInputs | null {
  const hours = params.get('hours')?.split(',').map(Number) ?? [];
  if (hours.length !== AREA_IDS.length) return null;
  const parsed = calculatorInputsSchema.safeParse({
    industry: params.get('industry'),
    teamSize: params.get('team'),
    revenue: params.get('revenue'),
    adoption: params.get('ai'),
    hours: Object.fromEntries(AREA_IDS.map((area, index) => [area, hours[index]])),
    hourlyCost: Number(params.get('rate')),
  });
  return parsed.success ? parsed.data : null;
}

/** Opening message for the chat, built from the calculator answers. */
export function buildBusinessDescription(inputs: CalculatorInputs, result: SavingsResult) {
  const industry = INDUSTRIES[inputs.industry].label.toLowerCase();
  const busiest = [...result.areas]
    .sort((a, b) => b.hoursPerWeek - a.hoursPerWeek)
    .slice(0, 3)
    .map((area) => `${area.hoursPerWeek} hours a week on ${AREAS[area.area].label.toLowerCase()}`)
    .join(', ');
  return (
    `I run a ${industry} business with ${inputs.teamSize} people and about ${REVENUE_LABELS[inputs.revenue]} in monthly revenue. ` +
    `We spend about ${busiest}. Where could AI save us the most time?`
  );
}
