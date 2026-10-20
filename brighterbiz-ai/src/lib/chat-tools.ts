import { tool, type InferUITools, type UIDataTypes, type UIMessage } from 'ai';
import { z } from 'zod';
import { searchBusiness } from './business-search';
import { recommendationSchema } from './recommendations';

export function createChatTools() {
  let didSearch = false;

  return {
  think: tool({
    description:
      'Share 2-5 short, business-specific observations before recommending anything. Shown to the user as your thinking.',
    inputSchema: z.object({
      steps: z.array(z.string()).describe('Short observations, each under 15 words'),
    }),
    execute: async ({ steps }) => ({ stepCount: steps.length }),
  }),
  askForDetails: tool({
    description:
      'Ask one follow-up when the business name and a place, or a website, are missing. Stops the turn. Do not recommend yet.',
    inputSchema: z.object({
      question: z
        .string()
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
      'Present AI recommendations to the user as interactive cards. Use 4 for a new plan, or 1 when replacing a recommendation the user said is not a fit.',
    inputSchema: z.object({
      replacesTitle: z
        .string()
        .optional()
        .describe('Only when swapping: the exact title of the recommendation being replaced'),
      intro: z.string().describe('One sentence introducing the recommendations'),
      recommendations: z
        .array(recommendationSchema)
        .describe('4 recommendations for a new plan, or exactly 1 replacement when swapping'),
    }),
    execute: async ({ recommendations }) => ({
      recommendations: recommendations.slice(0, 4),
    }),
  }),
  };
}

export type ChatTools = ReturnType<typeof createChatTools>;
export type ChatUIMessage = UIMessage<never, UIDataTypes, InferUITools<ChatTools>>;
