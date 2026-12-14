export const SITE_URL = 'https://brighterbiz.ai';
export const CALCULATOR_PATH = '/ai-savings-calculator';

export const CALCULATOR_TITLE = 'AI Savings Calculator for Small Business';
export const CALCULATOR_DESCRIPTION =
  'Free AI savings calculator for small businesses. Estimate the hours and dollars AI could save in customer service, marketing, admin, sales, bookkeeping, and HR.';

/** First answer on the page. Written to be quoted on its own. */
export const CALCULATOR_ANSWER =
  'For most small businesses, AI can take on 30–60% of the hours spent on routine work in customer service, admin, marketing, sales, bookkeeping, and HR. A team spending 40 hours a week on that work at $25 an hour usually gets back 15–20 hours a week, worth about $20,000–$25,000 a year in staff time before tool costs. Enter your own hours below to see your number.';

export const HOW_TO_STEPS = [
  {
    name: 'Describe the business',
    text: 'Pick your industry, team size, revenue range, how much AI you already use, and your average hourly labor cost.',
  },
  {
    name: 'Enter weekly hours',
    text: 'Set the hours your team spends each week in six areas. Defaults are filled in from your industry.',
  },
  {
    name: 'See your savings',
    text: 'The calculator shows hours back, net savings after tool costs, and payback time, with a written analysis of where to start.',
  },
];

export const CALCULATOR_FAQS: { question: string; answer: string; cta?: 'consult' }[] = [
  {
    question: 'How much can AI save a small business?',
    answer:
      'Most small businesses can hand 30–60% of routine hours to AI in customer service, admin, marketing, sales, bookkeeping, and HR. For a team spending 40 hours a week on that work at $25 an hour, that is usually 15–20 hours a week and about $20,000–$25,000 a year in staff time, before tool costs.',
  },
  {
    question: 'How does the AI savings calculator work?',
    answer:
      'It multiplies the hours you spend in each area by the share of that work AI typically handles, adjusted for your industry and how much AI you already use. Hours saved are valued at your hourly labor cost, then estimated monthly tool costs are subtracted. Payback is the one-time setup estimate divided by net monthly savings.',
  },
  {
    question: 'How accurate are the estimates?',
    answer:
      'They are planning estimates, not quotes. The benchmarks lean conservative, and the result is shown with a range of 25% either side. Actual savings depend on how consistently the tools are used and how much of the work is truly repetitive.',
  },
  {
    question: 'Which areas of a small business save the most with AI?',
    answer:
      'Admin and scheduling and customer service usually return the most, because they are high-volume and repetitive. Bookkeeping and marketing come next. Sales and hiring save less per hour, but the time saved there often brings in revenue or better hires.',
  },
  {
    question: 'What AI tools does the calculator assume?',
    answer:
      'Website and phone agents for customer service, AI writing tools for marketing, scheduling and workflow automations for admin, CRM follow-up automation for sales, receipt and invoice processing for bookkeeping, and applicant screening for HR. Each area includes an estimated monthly cost that grows with team size.',
  },
  {
    question: 'I run the business alone. Is this still useful?',
    answer:
      'Yes. For a solo owner the savings show up as hours you get back rather than payroll you reduce. Use what your time is worth per hour as the labor cost.',
  },
  {
    question: 'Is the calculator free? Do I need an account?',
    answer:
      'It is free, with no account and no card. The numbers are calculated in your browser. Your answers are sent to our AI model only to write the personalized analysis, and are not saved.',
  },
  {
    question: 'What should I do with my results?',
    answer:
      'Start with the area at the top of your list. Book a free consult and we will go over what it would cost to set up and how to put it in place in your business.',
    cta: 'consult',
  },
];
