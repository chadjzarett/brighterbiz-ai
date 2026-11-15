import { z } from 'zod';
import {
  BarChart3, CalendarCheck, CheckCircle2, Circle, DollarSign, Hexagon,
  Instagram, Lightbulb, Mail, Megaphone, MessageCircle, PhoneCall, Settings,
  Share2, Star, Users,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORIES = [
  'Customer Service', 'Marketing', 'Operations', 'Analytics', 'Automation',
  'Content Creation', 'Sales', 'Finance', 'HR & Hiring', 'Legal & Compliance',
  'Productivity', 'E-commerce', 'Customer Insights', 'IT & Security',
] as const;

export const revenueExampleSchema = z.object({
  example: z
    .string()
    .max(140)
    .describe('Worked monthly illustration, e.g. "20 recovered repeat appointments × $110"'),
  outcome: z.string().max(40).describe('Monthly result of that illustration, e.g. "+$2,200"'),
});

export const operatingToolSchema = z.object({
  title: z
    .string()
    .max(120)
    .describe(
      'Name of one AI-assisted tool built around how this business runs. Include the word AI. No product names. Example: "AI client book for repeat visits and follow-ups"'
    ),
  fitsBecause: z
    .string()
    .max(320)
    .describe(
      'One or two sentences on how this work is likely tracked today and why a tool shaped to this business would help. Label the current system as an assumption when it was not confirmed.'
    ),
  holds: z
    .array(z.string().max(72))
    .min(3)
    .max(4)
    .describe(
      'Three or four short phrases for what the tool keeps in one place, specific to this business. Example: "Client history and preferences"'
    ),
  aiDoes: z
    .string()
    .max(240)
    .describe(
      'One sentence on the AI work inside the tool, such as drafting follow-ups, flagging overdue jobs, or summarizing notes.'
    ),
  implementationEffort: z
    .string()
    .max(80)
    .describe('Labeled effort estimate, starting with "About". Example: "About 20–40 hours"'),
  monthlyCost: z
    .string()
    .max(40)
    .describe('Estimated monthly cost only. Example: "$150–400"'),
  kpi: z
    .string()
    .max(60)
    .describe('The main KPI this tool would move, in two to six words. Example: "Repeat visits"'),
  revenueExample: revenueExampleSchema.describe(
    'One worked monthly illustration. The outcome should sit inside a cautious range. An illustration, not a guarantee.'
  ),
  validationStep: z
    .string()
    .max(180)
    .describe('The first thing to confirm: how they track customers, jobs, or follow-ups today.'),
});

export const websiteOpportunitySchema = z.object({
  title: z
    .string()
    .max(120)
    .describe(
      'Title of one AI feature for the website or offering. Include the word AI. Example: "AI style consultation assistant"'
    ),
  description: z
    .string()
    .max(480)
    .describe(
      'Two or three sentences on how a customer would use this AI feature and how it could bring in business. No product names.'
    ),
});

export const recommendationSchema = z.object({
  title: z
    .string()
    .max(120)
    .describe(
      'AI use-case title, about 12 words maximum, and it must include the word AI. Example: "AI receptionist for missed calls and after-hours bookings"'
    ),
  description: z
    .string()
    .max(240)
    .describe('One sentence, about 140 characters, on the gap and why this idea matters for this business. No product or tool names.'),
  implementationApproach: z
    .string()
    .max(320)
    .describe('One concise sentence describing the systems, information, workflow, and human oversight needed to implement the use case'),
  category: z.enum(CATEGORIES),
  hoursSaved: z
    .string()
    .max(120)
    .describe('Labeled estimate of time back, e.g. "About 4–6 hours a week"'),
  implementationEffort: z
    .string()
    .max(120)
    .describe('Labeled estimate of implementation effort, e.g. "About 8–12 hours to implement"'),
  estimatedCost: z
    .string()
    .max(160)
    .describe('Directional setup and ongoing cost range, e.g. "Roughly $1,500–3,000 to set up, plus $100–300 a month"'),
  monthlyCost: z
    .string()
    .max(40)
    .describe('Estimated monthly cost only, for the summary table. Example: "$100–300"'),
  impact: z
    .string()
    .max(160)
    .describe('Labeled estimate of savings or revenue, e.g. "Roughly $1,800–2,400 a month in recovered bookings"'),
  revenueExamples: z
    .array(revenueExampleSchema)
    .min(1)
    .max(2)
    .describe(
      'One or two worked monthly revenue illustrations. The outcome should sit inside the impact range. These are illustrations, not guarantees.'
    ),
  kpi: z
    .string()
    .max(60)
    .describe('The main KPI this idea would move, in two to six words. Example: "Booked appointments"'),
  assumptions: z
    .array(z.string().max(160))
    .min(1)
    .max(3)
    .describe('One to three material assumptions behind the time and financial estimates'),
  oversight: z
    .string()
    .max(220)
    .describe('The most important human-review, privacy, consent, or security safeguard'),
  validationStep: z
    .string()
    .max(180)
    .describe('One practical fact or workflow to validate before implementation'),
});

export type OperatingTool = z.infer<typeof operatingToolSchema>;
export type WebsiteOpportunity = z.infer<typeof websiteOpportunitySchema>;

export function withAiTitle(title: string) {
  const trimmed = title.trim().replace(/\s+/g, ' ');
  if (!trimmed || /\bAI\b/i.test(trimmed)) return trimmed;
  return `AI ${trimmed}`;
}

export type RecommendationInput = z.infer<typeof recommendationSchema>;

export interface Recommendation extends RecommendationInput {
  id: number;
}

export interface BusinessFormData {
  businessName: string;
  businessType: string;
  businessDescription: string;
  companySize: string;
  monthlyRevenue: string;
  yearsInBusiness: string;
  primaryGoals: string[];
  currentChallenges: string[];
  techComfort: string;
  budget: string;
  timeline: string;
  focusAreas: string[];
  additionalInfo?: string;
}

const categoryStyles: Array<[string, string]> = [
  ['customer insight', 'bg-rose-500/10 text-rose-800 dark:text-rose-300'],
  ['customer', 'bg-rose-500/10 text-rose-800 dark:text-rose-300'],
  ['marketing', 'bg-amber-500/10 text-amber-800 dark:text-amber-300'],
  ['analytics', 'bg-sky-500/10 text-sky-800 dark:text-sky-300'],
  ['operations', 'bg-indigo-500/10 text-indigo-800 dark:text-indigo-300'],
  ['automation', 'bg-violet-500/10 text-violet-800 dark:text-violet-300'],
  ['content', 'bg-fuchsia-500/10 text-fuchsia-800 dark:text-fuchsia-300'],
  ['sales', 'bg-orange-500/10 text-orange-800 dark:text-orange-300'],
  ['finance', 'bg-teal-500/10 text-teal-800 dark:text-teal-300'],
  ['hr', 'bg-cyan-500/10 text-cyan-800 dark:text-cyan-300'],
  ['legal', 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300'],
  ['productivity', 'bg-blue-500/10 text-blue-800 dark:text-blue-300'],
  ['commerce', 'bg-pink-500/10 text-pink-800 dark:text-pink-300'],
  ['security', 'bg-slate-500/15 text-slate-700 dark:text-slate-300'],
];

export function getCategoryClass(category: string) {
  const normalized = category.toLowerCase();
  const match = categoryStyles.find(([key]) => normalized.includes(key));
  return match ? match[1] : 'bg-tertiary text-secondary';
}

const difficultyConfigs: Record<string, { text: string; Icon: LucideIcon; label: string }> = {
  Easy: {
    text: 'text-emerald-700 dark:text-emerald-400',
    Icon: CheckCircle2,
    label: 'Easy to implement',
  },
  Medium: {
    text: 'text-amber-700 dark:text-amber-400',
    Icon: Hexagon,
    label: 'Moderate difficulty',
  },
  Advanced: {
    text: 'text-red-600 dark:text-red-400',
    Icon: Star,
    label: 'Advanced implementation',
  },
};

export function getDifficultyConfig(difficulty: string) {
  return (
    difficultyConfigs[difficulty] ?? {
      text: 'text-secondary',
      Icon: Circle,
      label: difficulty,
    }
  );
}

const recommendationIcons: Array<{
  test: RegExp;
  source: 'title' | 'category';
  Icon: LucideIcon;
  className: string;
}> = [
  { test: /call|phone|reception|voicemail|after.hours/, source: 'title', Icon: PhoneCall, className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { test: /schedule|appointment|booking|reservation/, source: 'title', Icon: CalendarCheck, className: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  { test: /reminder|follow/, source: 'title', Icon: Mail, className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { test: /marketing|campaign|promotion/, source: 'title', Icon: Megaphone, className: 'bg-orange-500/15 text-orange-700 dark:text-orange-300' },
  { test: /analytics|feedback|insight|report/, source: 'title', Icon: BarChart3, className: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  { test: /review|sentiment/, source: 'title', Icon: MessageCircle, className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
  { test: /customer|client|patient/, source: 'title', Icon: Users, className: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  { test: /automation|tool|auto/, source: 'title', Icon: Settings, className: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
  { test: /instagram/, source: 'title', Icon: Instagram, className: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300' },
  { test: /social|post/, source: 'title', Icon: Share2, className: 'bg-pink-500/15 text-pink-700 dark:text-pink-300' },
  { test: /payment|invoice|cost|price/, source: 'title', Icon: DollarSign, className: 'bg-teal-500/15 text-teal-700 dark:text-teal-300' },
  { test: /complete|done|success/, source: 'title', Icon: CheckCircle2, className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { test: /analytics/, source: 'category', Icon: BarChart3, className: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  { test: /marketing/, source: 'category', Icon: Megaphone, className: 'bg-orange-500/15 text-orange-700 dark:text-orange-300' },
  { test: /customer/, source: 'category', Icon: Users, className: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  { test: /operations|automation/, source: 'category', Icon: Settings, className: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
];

const fallbackIcon = {
  Icon: Lightbulb,
  className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export function getRecommendationIconStyle(rec: { title: string; category: string }) {
  const title = rec.title.toLowerCase();
  const category = rec.category.toLowerCase();
  const match = recommendationIcons.find((item) =>
    (item.source === 'title' ? title : category).match(item.test)
  );
  return match ?? fallbackIcon;
}

export function getRecommendationIcon(rec: { title: string; category: string }): LucideIcon {
  return getRecommendationIconStyle(rec).Icon;
}
