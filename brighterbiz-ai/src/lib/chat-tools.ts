import { tool, type InferUITools, type UIDataTypes, type UIMessage } from 'ai';
import { z } from 'zod';
import { recommendationSchema } from './recommendations';

export const chatTools = {
  think: tool({
    description:
      'Share 2-5 short, business-specific observations before recommending anything. Shown to the user as your thinking.',
    inputSchema: z.object({
      steps: z.array(z.string()).describe('Short observations, each under 15 words'),
    }),
    execute: async ({ steps }) => ({ stepCount: steps.length }),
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

export type ChatUIMessage = UIMessage<never, UIDataTypes, InferUITools<typeof chatTools>>;
