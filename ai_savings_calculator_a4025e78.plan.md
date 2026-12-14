---
name: AI Savings Calculator
overview: Build a standalone, search-optimized `/ai-savings-calculator` page for BrighterBiz.ai that helps SMB owners quantify the time and cost savings of AI across six business areas. The page is reachable from the top nav, the footer, and the landing page's results (features) section. It ships with Google SEO (metadata, canonical, sitemap, robots, Open Graph image, JSON-LD) and AEO (answer-first copy, FAQ, methodology, AI-crawler access, llms.txt) so it can rank in Google and be cited by AI search. A multi-step form gives instant client-side numbers, then an AI SDK structured-output call adds a personalized analysis.
todos:
  - id: constants
    content: Create calculator-constants.ts with industries, areas, industry hour defaults, efficiency multipliers, adoption adjustments, tool and setup cost benchmarks
    status: completed
  - id: engine
    content: "Create calculator-engine.ts with pure calculation functions: per-area savings, totals, range, ROI payback, hours saved, URL encode/decode of inputs"
    status: completed
  - id: ai-types
    content: Create calculator-types.ts with shared input, result, and Zod analysis schema types
    status: completed
  - id: api-route
    content: Create /api/savings-analysis route using AI SDK generateText + Output.object (Zod schema) with the same OpenAI model as the chat route
    status: completed
  - id: form-components
    content: Build the multi-step SavingsCalculator client component (profile, time, costs) with segmented controls and range sliders
    status: completed
  - id: results-dashboard
    content: Build SavingsResults with hero metrics, per-area breakdown bars, area cards, AI analysis panel with loading and retry states, and CTAs
    status: completed
  - id: page
    content: Create /ai-savings-calculator as a server-rendered page with metadata, shared SiteHeader, answer-first intro, calculator, methodology, benchmark table, FAQ, and closing CTA
    status: completed
  - id: seo-aeo
    content: Add metadataBase, canonical, sitemap.ts, robots.ts (AI crawlers allowed), opengraph-image, JSON-LD (WebApplication, FAQPage, HowTo, BreadcrumbList), public/llms.txt
    status: completed
  - id: entry-points
    content: Link the page from the homepage top nav (desktop and mobile), the footer Product column, and a calculator callout in the homepage results (features) section; make footer anchors work off the homepage
    status: completed
  - id: polish
    content: Shareable results URL, mobile pass, dark mode, reduced motion, type check, lint, and build
    status: completed
isProject: false
---

# AI Savings Calculator for [BrighterBiz.ai](https://brighterbiz.ai)

## Product Rationale

SMB owners know AI is important but struggle to justify the investment. The savings calculator translates abstract AI capabilities into dollar figures and hours saved, the terms business owners actually use. The page serves three purposes:

- **Organic acquisition.** "AI savings calculator", "how much can AI save my small business", and similar queries are high intent. A dedicated, crawlable page can rank in Google and be quoted by AI search (Google AI Overviews, ChatGPT search, Perplexity, Claude).
- **Lead generation.** Results lead into the existing chat (`/results`) with a prefilled description, or into the free consult.
- **Education.** It shows which areas return the most time for this specific business.

---

## The New Page

**Route:** `/ai-savings-calculator`

The slug matches the primary keyword ("AI savings calculator") exactly. It is a real route, not a homepage section, so it can carry its own title, description, canonical URL, structured data, and sitemap entry.

### Page structure (top to bottom)

1. **Shared site header** (`SiteHeader`): logo to `/`, nav links (How it works, Results, FAQ as `/#...`, plus "Savings calculator" marked current), theme toggle, "Try for free" to `/`. Mobile menu matches the homepage.
2. **Hero, answer first.** H1 "AI Savings Calculator for Small Business". Directly under it, a 2-3 sentence plain-language answer: what the calculator does and the typical range, e.g. "Most small businesses can get back 25-60% of the hours spent on repetitive work..." This is the passage AI search engines lift as a citation.
3. **The calculator** (client component): 3-step form, then results.
4. **How the calculator works.** Short methodology with the formula in plain words. Numbered steps (also emitted as `HowTo` JSON-LD).
5. **Benchmark table.** Six areas, what AI handles, typical share of hours AI can take on. Rendered as a real `<table>` so both Google and LLMs can parse it.
6. **FAQ.** 6-8 questions phrased the way people search ("How much can AI save a small business?", "Is the calculator free?", "How accurate are the estimates?"). Same content emitted as `FAQPage` JSON-LD.
7. **Closing CTA band** (matches homepage dark band): go to the chat for a plan, or book the free consult.
8. **Footer** (shared).

Static content (sections 2, 4, 5, 6) is server-rendered so crawlers see it without running JavaScript. Only the calculator is a client component.

### Entry points

| Location | Change |
| --- | --- |
| Homepage top nav (desktop + mobile menu) | Add "Savings calculator" linking to `/ai-savings-calculator` (a route link, not a scroll anchor) |
| Footer, Product column | Add "AI Savings Calculator". Change existing `#hero`/`#results`/`#faq` anchors to `/#...` so they work from the new page too |
| Homepage results (features) section | Below the three stat cards, a full-width callout: "Run the numbers for your business" with a link to the calculator. This is the section that already talks about hours and dollars back, so it is the natural features slot |

---

## SEO (Google)

- **Root `metadataBase`** set to `https://brighterbiz.ai` in `layout.tsx` so canonical and OG URLs resolve absolutely.
- **Page metadata** (`export const metadata` in the server `page.tsx`):
  - Title: "AI Savings Calculator for Small Business | BrighterBiz.ai"
  - Description: "Free AI savings calculator for small businesses. Estimate the hours and dollars AI could save in customer service, marketing, admin, sales, bookkeeping, and HR."
  - `alternates.canonical: '/ai-savings-calculator'`
  - Open Graph and Twitter card with a page-specific title and description
  - `robots: { index: true, follow: true }` with `max-snippet: -1` and `max-image-preview: large`, so Google can show long snippets
- **Open Graph image:** `app/ai-savings-calculator/opengraph-image.tsx` built with `next/og` `ImageResponse` (no binary asset to maintain).
- **`app/sitemap.ts`:** `/` and `/ai-savings-calculator` with `lastModified`.
- **`app/robots.ts`:** allow all and point to the sitemap. Disallow `/api/` and `/results` (session-specific chat pages).
- **Semantics:** one H1, logical H2/H3 order, descriptive link text, real `<table>`, labelled form controls.
- **Performance:** no new dependencies. The calculator is a single client island, and the static sections need no JavaScript.

## AEO (AI search and answer engines)

- **Answer-first copy:** the first paragraph under the H1 directly answers "how much can AI save a small business" with a range and the main drivers.
- **Explicit AI crawler access in `robots.ts`:** `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended` are allowed on public pages.
- **JSON-LD** (one `@graph` script tag in the page):
  - `WebApplication` (name, `applicationCategory: BusinessApplication`, `offers.price: 0`, `featureList`)
  - `FAQPage` generated from the same FAQ array the page renders, so they never drift
  - `HowTo` for the three steps
  - `BreadcrumbList` (Home > AI Savings Calculator)
  - `Organization` publisher reference
- **Quotable facts:** benchmark percentages live in one constants file and render into both the table and the methodology copy, so the numbers on the page match the calculator.
- **Visible freshness:** "Benchmarks last reviewed {Month Year}" under the methodology, from a constant.
- **`public/llms.txt`:** short site summary for LLM crawlers, linking the homepage and the calculator with one-line descriptions.

---

## Calculator Design: What We Are Calculating

The model applies **efficiency multipliers** (the share of an area's hours AI can realistically take on) to the user's actual hours and labor cost, across six areas:

- **Customer Service**: Phone and email volume, after-hours gaps. Chat and voice agents handle 40-60% of routine inquiries.
- **Marketing & Content**: Social posts, emails, blog content. AI drafting cuts production time 50-65%.
- **Admin & Scheduling**: Data entry, booking, document processing. Automation removes 55-70% of manual admin.
- **Sales & Lead Management**: Follow-ups, lead qualification, CRM updates. Automated follow-up and scoring take on 30-45%.
- **Finance & Invoicing**: Invoicing, expense tracking, reconciliation. AI processing removes 45-60% of bookkeeping labor.
- **HR & Hiring**: Resume screening, onboarding docs, policy questions. AI screening and Q&A save 30-45%.

Multipliers are configurable in `calculator-constants.ts`, adjusted per industry where the fit is notably stronger or weaker, and reduced when the business already uses AI.

---

## UX Flow: Multi-Step Interactive Form

```mermaid
flowchart LR
    Step1["Step 1\nBusiness profile"] --> Step2["Step 2\nWeekly hours"]
    Step2 --> Step3["Step 3\nCosts"]
    Step3 --> Results["Results\n(instant)"]
    Results --> AI["AI analysis\n(loads after)"]
    AI --> CTA["Chat plan or\nfree consult"]
```

**Step 1: Business profile**

- Industry (Restaurant / Cafe, Retail, Professional Services, Healthcare, Real Estate, E-commerce, Fitness / Wellness, Legal, Accounting, Home Services, Other)
- Team size (1-5, 6-15, 16-50, 51-100)
- Monthly revenue (Under $25K, $25K-$100K, $100K-$500K, $500K+)
- Current AI use (None, Basic, Moderate, Advanced)

**Step 2: Weekly hours per area.** One slider per area (0-40 hrs/week). Defaults come from the selected industry and scale with team size, until the user edits a slider.

**Step 3: Costs**

- Average loaded hourly labor cost (slider $15-$100, default $25)
- Current monthly software spend (optional number)

**Results: two phases**

- **Phase 1, instant (client-side):** annual savings with a low-high range, hours back per week, net monthly savings, payback period, per-area bars, per-area cards (current vs. with AI, hours saved, suggested tool cost).
- **Phase 2, AI analysis (background request):** executive summary, per-area insight with specific actions and tools, a "Start here > Next > Then" roadmap, a confidence label, and one caveat. Loading uses the existing `skeleton-shimmer`. A failure shows a quiet message with Retry, and Phase 1 stays on screen.
- **CTAs:** "Get a plan for my business" opens `/results?business=...` with a description built from the calculator inputs. "Talk to us" opens the existing `HomePageConsultationModal`. "Copy link" copies a URL with the inputs encoded in query params.

---

## Technical Architecture

### AI provider: OpenAI through the Vercel AI SDK

The repo has moved from the `openai` package to the AI SDK (`ai` v7 + `@ai-sdk/openai`). The analysis route follows the chat route:

- `generateText({ model: openai(<same model as /api/chat>), output: Output.object({ schema }) })`. The Zod schema is enforced as a structured output, so the client receives a typed object with no JSON parsing.
- Same `OPENAI_API_KEY` check and user-facing error mapping as `/api/chat`.
- The request body is validated with Zod (bounded hours, costs, and enums) before any model call.

### New files

- `src/app/ai-savings-calculator/page.tsx`: server component with metadata, JSON-LD, and static SEO sections; renders the client calculator
- `src/app/ai-savings-calculator/opengraph-image.tsx`: generated OG image
- `src/app/api/savings-analysis/route.ts`: AI analysis endpoint
- `src/app/sitemap.ts`, `src/app/robots.ts`
- `public/llms.txt`
- `src/components/SiteHeader.tsx`: shared header for subpages
- `src/components/calculator/SavingsCalculator.tsx`: step form, state, and URL sync
- `src/components/calculator/SavingsResults.tsx`: results dashboard and AI panel
- `src/components/calculator/controls.tsx`: `Segmented`, `RangeField`, `StepIndicator`
- `src/lib/calculator-constants.ts`, `src/lib/calculator-engine.ts`, `src/lib/calculator-types.ts`
- `src/lib/calculator-content.ts`: FAQ, how-to steps, and intro copy shared by the page and the JSON-LD

### Existing files to modify

- `src/app/layout.tsx`: `metadataBase`
- `src/app/page.tsx`: nav item (desktop + mobile) and the results-section callout
- `src/components/Footer.tsx`: calculator link; anchors become `/#...`

### Savings calculation (`calculator-engine.ts`)

```typescript
multiplier = clamp(baseMultiplier[area] * industryFit[industry][area] * adoptionFactor[adoption], 0, 0.85)
weeklyHoursSaved = hoursPerWeek * multiplier
monthlyLaborSaved = weeklyHoursSaved * hourlyCost * 4.33
monthlyToolCost = toolCost[area] * sizeFactor[teamSize]      // only for areas with hours > 0
netMonthlySavings = monthlyLaborSaved - monthlyToolCost
setupCost = sum(setupCost[area]) * sizeFactor[teamSize]
paybackMonths = setupCost / totalNetMonthlySavings
range = annual * [0.75, 1.25]
```

Areas with 0 hours are skipped. Businesses with 1-5 people get "hours you get back" framing, since the owner is usually the labor.

### AI analysis schema

```typescript
{
  executiveSummary: string,                 // 2 short paragraphs, references exact figures
  areaInsights: { area, headline, insight, actions: string[], tools: { name, price, reason }[] }[],
  roadmap: { phase: 'Start here' | 'Next' | 'Then', area, reason, timeframe }[],
  confidence: 'Conservative' | 'Moderate' | 'Aggressive',
  caveat: string
}
```

The prompt includes the profile, the hours per area (non-zero only), the financials, and the precomputed per-area figures, with instructions to reference those figures exactly and to tailor tools to the industry and team size.

### Error handling and cost

- One model call per completed calculation. Retry is user-initiated.
- Validation rejects out-of-range input with a 400 before calling the model.
- Rate limiting is not in place yet (same as `/api/chat`). Add it before paid traffic is pointed at the page.

---

## Edge Cases

- **All hours zero:** the results button stays disabled until at least one area has hours.
- **Already using AI:** multipliers are reduced by the adoption factor.
- **Net savings at or below zero:** payback shows "Not yet", and the copy suggests starting with the largest area only.
- **Mobile:** steps go full-width and results stack.
- **Dark mode:** uses the existing CSS variables and `dark:` classes.
- **Reduced motion:** no count-up animation and no slide transitions.
- **Shared links:** a valid `?i=` param restores inputs and opens results directly.
