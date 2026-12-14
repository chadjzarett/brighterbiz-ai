import { generateText, Output } from 'ai';
import { openai } from '@ai-sdk/openai';
import {
  ADOPTION_LABELS,
  AREAS,
  INDUSTRIES,
  REVENUE_LABELS,
} from '@/lib/calculator-constants';
import { calculateSavings, formatHours, formatMoney, formatPayback } from '@/lib/calculator-engine';
import { calculatorInputsSchema, savingsAnalysisSchema, type CalculatorInputs } from '@/lib/calculator-types';

export const maxDuration = 60;

/** A typical analysis takes ~10s; two attempts must fit inside maxDuration. */
const ATTEMPT_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 2;

const INSTRUCTIONS = `You are a senior AI consultant for small businesses.
Write for the owner, not an engineer: plain, specific, and calm. No hype.
Plain text only: no markdown, asterisks, or headings.
Ground every point in the figures provided. Never invent different totals.
The owner already sees every figure above your analysis. Explain what the numbers mean for this business instead of restating them.
Describe what AI would take on in each area. Never name specific software products, vendors, or prices.
Order the roadmap by return for effort: the area with the best savings for the least setup goes first.
Where an area's tool cost outweighs its savings, say so plainly and suggest waiting.`;

function toUserFacingError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (/api key/i.test(message)) return 'Invalid OpenAI API key. Please check your configuration.';
  if (/quota|rate limit/i.test(message)) return 'The analysis is busy right now. Please try again shortly.';
  return 'We could not write the analysis. Please try again.';
}

function buildPrompt(inputs: CalculatorInputs) {
  const result = calculateSavings(inputs);
  const areaLines = result.areas.map(
    (area) =>
      `- ${area.area} (${AREAS[area.area].label}): ${area.hoursPerWeek} hrs/week now, ` +
      `${formatHours(area.weeklyHoursSaved)} hrs/week saved, ` +
      `${formatMoney(area.annualNetSavings)}/yr net after about ${formatMoney(area.monthlyToolCost)}/mo in tools`
  );

  return `BUSINESS PROFILE
- Industry: ${INDUSTRIES[inputs.industry].label}
- Team size: ${inputs.teamSize} people
- Monthly revenue: ${REVENUE_LABELS[inputs.revenue]}
- Current AI use: ${ADOPTION_LABELS[inputs.adoption]}

FINANCIALS
- Average hourly labor cost: $${inputs.hourlyCost}/hr

CALCULATED SAVINGS BY AREA (area id first; use these ids in your answer)
${areaLines.join('\n')}

TOTALS
- ${formatMoney(result.annualNetSavings)}/yr net (likely ${formatMoney(result.annualLow)}–${formatMoney(result.annualHigh)})
- ${formatHours(result.weeklyHoursSaved)} of ${result.weeklyHoursTotal} hrs/week back
- Setup about ${formatMoney(result.setupCost)}, payback ${formatPayback(result.paybackMonths).toLowerCase()}

Write the analysis. Include one areaInsights entry for each area listed above, in the same order.
Pick the three roadmap areas from the areas listed above.`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = calculatorInputsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Please check the calculator inputs and try again.' }, { status: 400 });
  }
  if (Object.values(parsed.data.hours).every((hours) => hours === 0)) {
    return Response.json({ error: 'Add hours to at least one area.' }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: 'OpenAI API key is not configured. Please check your environment variables.' },
      { status: 500 }
    );
  }

  const prompt = buildPrompt(parsed.data);
  for (let attempt = 1; ; attempt++) {
    try {
      const { output } = await generateText({
        model: openai('gpt-6-luna'),
        reasoning: 'none',
        instructions: INSTRUCTIONS,
        prompt,
        output: Output.object({ schema: savingsAnalysisSchema }),
        maxOutputTokens: 3000,
        maxRetries: 1,
        timeout: ATTEMPT_TIMEOUT_MS,
        abortSignal: request.signal,
      });
      return Response.json(output);
    } catch (error) {
      if (attempt < MAX_ATTEMPTS && !request.signal.aborted) continue;
      console.error('Savings analysis error:', error);
      return Response.json({ error: toUserFacingError(error) }, { status: 502 });
    }
  }
}
