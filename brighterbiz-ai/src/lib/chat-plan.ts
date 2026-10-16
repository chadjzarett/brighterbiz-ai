import type { ChatUIMessage } from './chat-tools';
import type { Recommendation, RecommendationInput } from './recommendations';

const normalize = (title: string) => title.trim().toLowerCase();

/**
 * The plan is the latest full set of recommendations with any later swaps applied.
 * Replaced titles are returned so earlier cards can be shown as swapped out.
 */
export function getCurrentPlan(messages: ChatUIMessage[]) {
  let plan: RecommendationInput[] = [];
  const replacedTitles = new Set<string>();

  for (const message of messages) {
    for (const part of message.parts) {
      if (part.type !== 'tool-presentRecommendations' || part.state !== 'output-available') continue;

      const { recommendations } = part.output;
      const replacesTitle = part.input.replacesTitle?.trim();

      if (replacesTitle && recommendations.length === 1) {
        replacedTitles.add(normalize(replacesTitle));
        const index = plan.findIndex((rec) => normalize(rec.title) === normalize(replacesTitle));
        plan = index === -1
          ? [...plan, recommendations[0]]
          : plan.map((rec, i) => (i === index ? recommendations[0] : rec));
      } else {
        plan = recommendations;
      }
    }
  }

  const recommendations: Recommendation[] = plan.map((rec, index) => ({ id: index + 1, ...rec }));
  return { recommendations, replacedTitles };
}

export function isReplaced(replacedTitles: Set<string>, title: string) {
  return replacedTitles.has(normalize(title));
}

export const actionMessages = {
  tellMeMore: (title: string) => `Tell me more about "${title}".`,
  setup: (title: string) => `How do I set up "${title}"? Walk me through the steps.`,
  swap: (title: string) => `"${title}" isn't a fit for us. Can you swap it for a different recommendation?`,
};
