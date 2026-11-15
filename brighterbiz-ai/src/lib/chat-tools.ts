import { tool, type InferUITools, type UIDataTypes, type UIMessage } from 'ai';
import { z } from 'zod';
import { searchBusiness } from './business-search';
import {
  operatingToolSchema,
  recommendationSchema,
  websiteOpportunitySchema,
  withAiTitle,
} from './recommendations';

export function createChatTools() {
  let didSearch = false;

  return {
  think: tool({
    description:
      'Share 2-5 short, business-specific observations before recommending anything. Shown to the user as your thinking.',
    inputSchema: z.object({
      steps: z
        .array(z.string().max(120))
        .min(2)
        .max(5)
        .describe('Short observations, each under 15 words'),
    }),
    execute: async ({ steps }) => ({ stepCount: steps.length }),
  }),
  askForDetails: tool({
    description:
      'Ask one follow-up when the business name and a place, or a website, are missing. Stops the turn. Do not recommend yet.',
    inputSchema: z.object({
      question: z
        .string()
        .max(180)
        .describe('One question asking for the business name, city, and website if they have one'),
    }),
    execute: async ({ question }) => ({ question }),
  }),
  researchBusiness: tool({
    description:
      'Look up the public website, Google listing, reviews, and social profiles for this business. Call once per turn. Returns sources with title, url, and snippet. An empty list means nothing public was found.',
    inputSchema: z.object({
      query: z
        .string()
        .describe('One search query built from the business name, city, and website'),
      city: z.string().optional().describe('City or region, when the user gave one'),
    }),
    execute: async ({ query, city }) => {
      if (didSearch) return { found: false, sources: [] };
      didSearch = true;
      return searchBusiness(query, city);
    },
  }),
  presentFindings: tool({
    description:
      'Show what the lookup found before recommending. Use only the researchBusiness result. Do not invent a website, reviews, or stats.',
    inputSchema: z.object({
      summary: z
        .string()
        .describe(
          'One sentence on the public presence. If nothing was found, use the empty-search sentence from the instructions.'
        ),
      has: z
        .array(z.string())
        .describe('Short sentences on what is already in place. Empty when the lookup found nothing.'),
      missing: z
        .array(z.string())
        .describe('Short sentences on the gaps. Ground these in the sources or in what the user said.'),
      lookedUp: z
        .boolean()
        .describe('True only when researchBusiness returned at least one source.'),
    }),
    execute: async (findings) => findings,
  }),
  presentRecommendations: tool({
    description:
      'Present AI recommendations as cards, then a summary table. Use 5-7 distinct AI recommendations for a new plan, or 1 when replacing a recommendation the user said is not a fit. Every title names an AI capability.',
    inputSchema: z.object({
      replacesTitle: z
        .string()
        .optional()
        .describe('Only when swapping: the exact title of the recommendation being replaced'),
      intro: z
        .string()
        .describe('One sentence when swapping. For a new plan, set this to "." because the app writes the header.'),
      businessName: z
        .string()
        .max(80)
        .optional()
        .describe(
          'Business name for the header "Our top [count] AI opportunities for [business name]". Required on a new plan.'
        ),
      operatingTool: operatingToolSchema
        .optional()
        .describe(
          'Required on a new plan. One AI-assisted tool built around how this business runs. Omit when swapping.'
        ),
      websiteOpportunity: websiteOpportunitySchema
        .optional()
        .describe(
          'Required on a new plan. One AI feature to add to the website or offering. Omit when swapping.'
        ),
      recommendations: z
        .array(recommendationSchema)
        .min(1)
        .max(7)
        .describe('5-7 distinct AI recommendations for a new plan, or exactly 1 replacement when swapping'),
    }),
    execute: async ({ recommendations, replacesTitle, businessName, operatingTool, websiteOpportunity }) => {
      const isSwap = Boolean(replacesTitle?.trim());
      const hasValidCount = isSwap
        ? recommendations.length === 1
        : recommendations.length >= 5 && recommendations.length <= 7;
      if (!hasValidCount) {
        throw new Error(
          `Expected ${isSwap ? '1 replacement' : '5-7 recommendations'}, received ${recommendations.length}.`
        );
      }
      const holds = (operatingTool?.holds ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 4);
      return {
        recommendations: recommendations.map((recommendation) => ({
          ...recommendation,
          title: withAiTitle(recommendation.title),
        })),
        businessName: businessName?.trim() || undefined,
        operatingTool:
          !isSwap &&
          operatingTool?.title &&
          operatingTool.fitsBecause &&
          operatingTool.aiDoes &&
          holds.length >= 3
            ? {
                title: withAiTitle(operatingTool.title),
                fitsBecause: operatingTool.fitsBecause.trim(),
                holds,
                aiDoes: operatingTool.aiDoes.trim(),
                implementationEffort: operatingTool.implementationEffort.trim(),
                monthlyCost: operatingTool.monthlyCost.trim(),
                kpi: operatingTool.kpi.trim(),
                revenueExample: {
                  example: operatingTool.revenueExample.example.trim(),
                  outcome: operatingTool.revenueExample.outcome.trim(),
                },
                validationStep: operatingTool.validationStep.trim(),
              }
            : undefined,
        websiteOpportunity:
          !isSwap && websiteOpportunity?.title && websiteOpportunity.description
            ? {
                title: withAiTitle(websiteOpportunity.title),
                description: websiteOpportunity.description.trim(),
              }
            : undefined,
      };
    },
  }),
  };
}

export type ChatTools = ReturnType<typeof createChatTools>;
export type ChatUIMessage = UIMessage<never, UIDataTypes, InferUITools<ChatTools>>;
