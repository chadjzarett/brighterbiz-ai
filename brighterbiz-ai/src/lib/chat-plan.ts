import type { ChatUIMessage } from './chat-tools';
import type { OperatingTool, Recommendation, RecommendationInput } from './recommendations';

const normalize = (title: string) => title.trim().toLowerCase();

/**
 * The plan is the latest full set of recommendations with any later swaps applied.
 * Replaced titles are returned so earlier cards can be shown as swapped out.
 */
export function getCurrentPlan(messages: ChatUIMessage[]) {
  let plan: RecommendationInput[] = [];
  const replacedTitles = new Set<string>();
  let planToolCallId: string | undefined;
  let operatingTool: OperatingTool | undefined;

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
        planToolCallId = part.toolCallId;
        operatingTool = part.output.operatingTool;
      }
    }
  }

  const recommendations: Recommendation[] = plan.map((rec, index) => ({ id: index + 1, ...rec }));
  return { recommendations, replacedTitles, planToolCallId, operatingTool };
}

export function isReplaced(replacedTitles: Set<string>, title: string) {
  return replacedTitles.has(normalize(title));
}

export const actionMessages = {
  tellMeMore: (title: string) => `Tell me more about "${title}".`,
  moreIdeas: (title: string) =>
    `Show me two other ideas besides "${title}" and the ones already on the plan.`,
  swap: (title: string) => `"${title}" isn't a fit for us. Can you swap it for a different recommendation?`,
};

const tellMeMorePattern = /^Tell me more about "(.+)"\.$/;
const moreIdeasPattern = /^Show me two other ideas besides "(.+)" and the ones already on the plan\.$/;

export type FollowUpOffer = {
  kind: 'more-info' | 'more-ideas';
  title: string;
};

export function readFollowUp(text: string): FollowUpOffer | null {
  const moreInfo = tellMeMorePattern.exec(text);
  if (moreInfo) return { kind: 'more-info', title: moreInfo[1] };
  const moreIdeas = moreIdeasPattern.exec(text);
  if (moreIdeas) return { kind: 'more-ideas', title: moreIdeas[1] };
  return null;
}
