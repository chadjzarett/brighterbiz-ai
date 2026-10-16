import { z } from 'zod';
import {
  BarChart3, CalendarCheck, CheckCircle2, Circle, DollarSign, Hexagon,
  Lightbulb, Mail, Megaphone, MessageCircle, Settings, Share2, Star, Users,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORIES = [
  'Customer Service', 'Marketing', 'Operations', 'Analytics', 'Automation',
  'Content Creation', 'Sales', 'Finance', 'HR & Hiring', 'Legal & Compliance',
  'Productivity', 'E-commerce', 'Customer Insights', 'IT & Security',
] as const;

export const recommendationSchema = z.object({
  title: z.string().describe('Short, professional title, max 6 words'),
  description: z
    .string()
    .describe('2-3 sentences (40-60 words) starting with an action verb, specific to this business'),
  category: z.enum(CATEGORIES),
  suggestedTools: z.array(z.string()).describe('3-6 realistic tools or platforms'),
  difficulty: z.enum(['Easy', 'Medium', 'Advanced']),
  estimatedCost: z.string().describe('Realistic small-business range, e.g. "$20–100/month"'),
  timeToImplement: z.string().describe('Short human-friendly range, e.g. "1–2 weeks"'),
});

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

const categoryStyles: Record<string, string> = {
  marketing: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
  analytics: 'bg-sky-500/10 text-sky-800 dark:text-sky-300',
  operations: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
  automation: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  customer: 'bg-rose-500/10 text-rose-800 dark:text-rose-300',
  sales: 'bg-orange-500/10 text-orange-800 dark:text-orange-300',
  finance: 'bg-teal-500/10 text-teal-800 dark:text-teal-300',
};

export function getCategoryClass(category: string) {
  const key = Object.keys(categoryStyles).find((k) =>
    category.toLowerCase().includes(k)
  );
  return key ? categoryStyles[key] : 'bg-tertiary text-secondary';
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

export function getRecommendationIcon(rec: { title: string; category: string }): LucideIcon {
  const title = rec.title.toLowerCase();
  const category = rec.category.toLowerCase();
  if (title.match(/schedule|appointment|booking|reservation/)) return CalendarCheck;
  if (title.match(/reminder|follow/)) return Mail;
  if (title.match(/marketing|campaign|promotion/)) return Megaphone;
  if (title.match(/analytics|feedback|insight|report/)) return BarChart3;
  if (title.match(/review|sentiment/)) return MessageCircle;
  if (title.match(/customer|client|patient/)) return Users;
  if (title.match(/automation|tool|auto/)) return Settings;
  if (title.match(/social|post|instagram/)) return Share2;
  if (title.match(/payment|invoice|cost|price/)) return DollarSign;
  if (title.match(/complete|done|success/)) return CheckCircle2;
  if (category.match(/analytics/)) return BarChart3;
  if (category.match(/marketing/)) return Megaphone;
  if (category.match(/customer/)) return Users;
  if (category.match(/operations|automation/)) return Settings;
  return Lightbulb;
}
