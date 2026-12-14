export const AREA_IDS = ['customerService', 'marketing', 'admin', 'sales', 'finance', 'hr'] as const;
export type AreaId = (typeof AREA_IDS)[number];

export type AreaInfo = {
  label: string;
  timeLabel: string;
  aiHandles: string;
  benchmark: string;
  baseMultiplier: number;
  toolCostPerMonth: number;
  setupCost: number;
};

/** Share of hours AI can take on, plus tool and setup costs for a team of 1-5. */
export const AREAS: Record<AreaId, AreaInfo> = {
  customerService: {
    label: 'Customer service',
    timeLabel: 'Calls, emails, messages, and common questions',
    aiHandles: 'Chat and voice agents answer routine questions, take bookings and orders, and cover after hours.',
    benchmark: '40–60%',
    baseMultiplier: 0.5,
    toolCostPerMonth: 60,
    setupCost: 1200,
  },
  marketing: {
    label: 'Marketing & content',
    timeLabel: 'Social posts, emails, blog posts, and ads',
    aiHandles: 'AI drafts posts, emails, and listings from your notes, then you edit and approve.',
    benchmark: '50–65%',
    baseMultiplier: 0.55,
    toolCostPerMonth: 40,
    setupCost: 500,
  },
  admin: {
    label: 'Admin & scheduling',
    timeLabel: 'Data entry, booking, paperwork, and reminders',
    aiHandles: 'Automations book appointments, send reminders, fill forms, and move data between apps.',
    benchmark: '55–70%',
    baseMultiplier: 0.6,
    toolCostPerMonth: 30,
    setupCost: 800,
  },
  sales: {
    label: 'Sales & follow-up',
    timeLabel: 'Lead follow-up, quotes, and CRM updates',
    aiHandles: 'Automated follow-ups, lead scoring, and CRM notes written from calls and emails.',
    benchmark: '30–45%',
    baseMultiplier: 0.38,
    toolCostPerMonth: 50,
    setupCost: 900,
  },
  finance: {
    label: 'Bookkeeping & invoicing',
    timeLabel: 'Invoices, expenses, and reconciliation',
    aiHandles: 'AI reads receipts and bills, drafts invoices, chases late payments, and matches transactions.',
    benchmark: '45–60%',
    baseMultiplier: 0.5,
    toolCostPerMonth: 30,
    setupCost: 700,
  },
  hr: {
    label: 'Hiring & HR',
    timeLabel: 'Job posts, screening, onboarding, and policy questions',
    aiHandles: 'AI screens applicants, drafts job posts and onboarding docs, and answers policy questions.',
    benchmark: '30–45%',
    baseMultiplier: 0.38,
    toolCostPerMonth: 25,
    setupCost: 500,
  },
};

export const INDUSTRY_IDS = [
  'restaurant',
  'retail',
  'professionalServices',
  'healthcare',
  'realEstate',
  'ecommerce',
  'fitness',
  'legal',
  'accounting',
  'homeServices',
  'other',
] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

type Industry = {
  label: string;
  /** Typical weekly hours per area for a team of 6-15. */
  hours: Record<AreaId, number>;
  /** Multiplier adjustments where AI fits this industry notably better or worse. */
  fit?: Partial<Record<AreaId, number>>;
};

export const INDUSTRIES: Record<IndustryId, Industry> = {
  restaurant: {
    label: 'Restaurant or cafe',
    hours: { customerService: 12, marketing: 5, admin: 8, sales: 2, finance: 5, hr: 4 },
    fit: { customerService: 1.1, sales: 0.8 },
  },
  retail: {
    label: 'Retail store',
    hours: { customerService: 10, marketing: 6, admin: 6, sales: 4, finance: 4, hr: 3 },
  },
  professionalServices: {
    label: 'Professional services',
    hours: { customerService: 6, marketing: 5, admin: 10, sales: 6, finance: 5, hr: 2 },
    fit: { admin: 1.1 },
  },
  healthcare: {
    label: 'Healthcare or dental',
    hours: { customerService: 12, marketing: 3, admin: 14, sales: 2, finance: 6, hr: 3 },
    fit: { customerService: 0.9, admin: 1.05 },
  },
  realEstate: {
    label: 'Real estate',
    hours: { customerService: 6, marketing: 8, admin: 8, sales: 10, finance: 3, hr: 1 },
    fit: { marketing: 1.1, sales: 1.15 },
  },
  ecommerce: {
    label: 'E-commerce',
    hours: { customerService: 12, marketing: 10, admin: 6, sales: 4, finance: 4, hr: 2 },
    fit: { customerService: 1.1, marketing: 1.1 },
  },
  fitness: {
    label: 'Fitness or wellness',
    hours: { customerService: 8, marketing: 6, admin: 8, sales: 4, finance: 3, hr: 2 },
    fit: { admin: 1.1 },
  },
  legal: {
    label: 'Law firm',
    hours: { customerService: 5, marketing: 3, admin: 14, sales: 3, finance: 5, hr: 2 },
    fit: { admin: 1.1, marketing: 0.9 },
  },
  accounting: {
    label: 'Accounting or bookkeeping',
    hours: { customerService: 5, marketing: 3, admin: 10, sales: 3, finance: 12, hr: 2 },
    fit: { finance: 1.1 },
  },
  homeServices: {
    label: 'Home services',
    hours: { customerService: 10, marketing: 4, admin: 8, sales: 5, finance: 4, hr: 2 },
    fit: { customerService: 1.1 },
  },
  other: {
    label: 'Other',
    hours: { customerService: 8, marketing: 5, admin: 8, sales: 4, finance: 4, hr: 2 },
  },
};

export const TEAM_SIZES = ['1-5', '6-15', '16-50', '51-100'] as const;
export type TeamSize = (typeof TEAM_SIZES)[number];

/** Scales default hours from the 6-15 baseline. */
export const TEAM_HOURS_SCALE: Record<TeamSize, number> = {
  '1-5': 0.5,
  '6-15': 1,
  '16-50': 2,
  '51-100': 3.5,
};

/** Scales tool seats and setup effort from the 1-5 baseline. */
export const TEAM_COST_SCALE: Record<TeamSize, number> = {
  '1-5': 1,
  '6-15': 1.6,
  '16-50': 2.8,
  '51-100': 4.5,
};

export const REVENUE_RANGES = ['under-25k', '25k-100k', '100k-500k', '500k-plus'] as const;
export type RevenueRange = (typeof REVENUE_RANGES)[number];

export const REVENUE_LABELS: Record<RevenueRange, string> = {
  'under-25k': 'Under $25K',
  '25k-100k': '$25K–$100K',
  '100k-500k': '$100K–$500K',
  '500k-plus': '$500K+',
};

export const ADOPTION_LEVELS = ['none', 'basic', 'moderate', 'advanced'] as const;
export type Adoption = (typeof ADOPTION_LEVELS)[number];

export const ADOPTION_LABELS: Record<Adoption, string> = {
  none: 'None yet',
  basic: 'Trying a tool',
  moderate: 'In a few areas',
  advanced: 'Part of daily work',
};

/** Less room to save when AI already handles part of the work. */
export const ADOPTION_FACTOR: Record<Adoption, number> = {
  none: 1,
  basic: 0.85,
  moderate: 0.65,
  advanced: 0.45,
};

export const MAX_MULTIPLIER = 0.85;
export const MAX_HOURS_PER_AREA = 40;
export const HOURLY_COST = { min: 15, max: 100, default: 25 };
export const WEEKS_PER_MONTH = 4.33;
export const ESTIMATE_RANGE = { low: 0.75, high: 1.25 };
export const BENCHMARKS_REVIEWED = 'December 2026';
