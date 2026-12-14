---
name: AI Readiness Score
overview: Add a free "AI Readiness Score" to BrighterBiz with two halves — Agent-Ready (can an AI agent find, understand, and act on the business's website) and AI Search Visibility (how the business shows up in ChatGPT, Claude, Gemini, and Perplexity). It lives in this app as a second front door on the landing page, a shareable report page, and a tool inside the chat, all powered by one scan engine that can later be spun out.
todos:
  - id: rubric
    content: Write the scoring rubric (checks, weights, vertical rules) and hand-score 10 real local businesses to validate it
    status: pending
  - id: site-audit
    content: Build src/lib/scan/site-audit.ts — safe fetch of homepage, robots.txt, sitemap, llms.txt; parse JSON-LD, booking/ordering providers, contact paths
    status: pending
  - id: scoring
    content: Build src/lib/scan/scoring.ts — pure, versioned scoring functions and top-fixes ranking
    status: pending
  - id: convex-scans
    content: Add scans table in Convex, a scan action, per-domain caching, and per-IP rate limiting
    status: pending
  - id: landing-widget
    content: Add ScoreWidget to the landing page (URL + name + city) with progressive results and two CTAs
    status: pending
  - id: chat-tool
    content: Add scoreBusiness chat tool and ScoreCard; feed gaps into recommendations; update AGENT_EXPERIENCE.md, prompts.ts, and evaluations together
    status: pending
  - id: ai-visibility
    content: Build src/lib/scan/ai-visibility.ts — prompt set across OpenAI, Perplexity, Gemini, and Claude with mention, rank, accuracy, and citation scoring
    status: pending
  - id: report-page
    content: Add /score/[id] shareable report with OG image, email-gated full report, and consultation handoff
    status: pending
  - id: phase3
    content: Live agent booking test, weekly monitoring emails, embeddable partner widget; revisit spin-out decision
    status: pending
isProject: false
---

# AI Readiness Score for BrighterBiz

## Recommendation: build it here, as one product with two halves

Build both ideas inside this app, as **one score with two halves**, rather than two separate web apps:

- **Agent-Ready** (out of 100): can an AI agent crawl the site, understand the business, and complete an action such as booking a call, reserving a table, or ordering food?
- **AI Search Visibility** (out of 100): when people ask ChatGPT, Claude, Gemini, or Perplexity about this business or its category, does it show up, and are the facts right?

Why here rather than a new app:

1. **Same buyer, same funnel.** Both scores are sold to a local business owner, and both end in the same consultation. `consultationRequests` in Convex, the consult modal, and the chat handoff already exist.
2. **The scores feed the plan.** The chat already runs `researchBusiness` and shows "what you have and what's missing" in `presentFindings`. A score makes that concrete and gives the recommendations evidence. For example, "no online booking path an agent can use" supports the AI receptionist or booking agent card that the guide already says to lead with.
3. **A second front door.** Some owners won't describe their business to a chat, but they will paste a URL to get a number. The score is the lead magnet, and the chat is the next step: "Get my AI plan."
4. **Shared infrastructure.** OpenAI web search (`business-search.ts`), Convex, rate limits, and the design system are already in place.

**When to spin it out:** build the scan engine as a self-contained module (`src/lib/scan/`) behind its own API so it can move later. Split it into its own product when one of these becomes true:

- You want **recurring monitoring** ("your AI visibility dropped this week") sold as a subscription. That's SaaS, not a consultation funnel.
- The buyer changes to **agencies, marketers, or multi-location brands** rather than owners.
- You want a **standalone free-tool domain** for search traffic. A `/score` route with its own landing copy gets most of that benefit first.

---

## What to build

### Half 1 — Agent-Ready Score

These checks are deterministic, cheap, and fast (about 5–10 seconds). They run against the business's own website, and they're weighted by vertical: a restaurant is judged on ordering and reservations, a salon on booking, a contractor on quote requests.

**Can agents reach you? (25 points)**
- `robots.txt` allows the major AI crawlers and agents: `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-User`, `PerplexityBot`, `Google-Extended`. (10)
- A `sitemap.xml` exists and is reachable. (5)
- Key content is in the server-rendered HTML, not only after JavaScript runs, and the site responds in a reasonable time. (10)

**Can agents understand you? (35 points)**
- schema.org JSON-LD with `LocalBusiness`, or a subtype such as `Restaurant` or `HairSalon`: name, address, phone, hours, and `priceRange`. (15)
- Services, menu, and prices are on the page as text, not in a PDF or image. (10)
- FAQ and policies (cancellation, delivery area, insurance accepted) are present. (5)
- `llms.txt` is present. This is an emerging convention, so it gets low weight. (5)

**Can agents act for a customer? (40 points)**
- A booking, reservation, or ordering path is detected. Fingerprint providers by link or script: Calendly, Acuity, Square Appointments, Vagaro, Boulevard, Mindbody, OpenTable, Resy, Tock, Toast, ChowNow, Square Online, and DoorDash/Uber Eats storefronts. (20)
- That path is agent-friendly: schema `potentialAction` (`ReserveAction`, `OrderAction`), a direct deep link rather than a modal behind a CAPTCHA, and agent-facing endpoints (an MCP server, agentic-commerce support) where they exist. (10)
- Contact paths are machine-readable: `tel:` and `mailto:` links, and a contact form without a hard CAPTCHA wall. (10)

> Agent protocols (MCP, OpenAI/Stripe Agentic Commerce Protocol, Google AP2, NLWeb, `llms.txt`) change fast. Keep that list in one config file, re-verify it before launch, and keep its weight low until adoption by local businesses is real.

### Half 2 — AI Search Visibility Score

This half asks the AI engines a fixed set of prompts and grades the answers.

**Prompt set (about 6 prompts per engine in the quick scan):**
- Brand prompts: "What is {name} in {city}?", "What are {name}'s hours and phone number?", "Is {name} any good?"
- Category prompts: "Best {category} in {city}", "Where should I get {service} near {neighborhood}?" These measure share of voice against competitors.

**Engines:** OpenAI with web search (already used), Perplexity Sonar, Gemini with Google Search grounding, and Claude with web search. Vercel AI Gateway can put all four behind one key and one bill.

**Scoring (100):**
- **Recognition (30):** the engine knows the business when asked by name.
- **Accuracy (25):** hours, phone, and address match the facts pulled from the website in Half 1. Wrong hours in ChatGPT is a fix an owner understands immediately.
- **Share of voice (35):** appears in category answers, and how high in the list. Also record which competitors are named instead.
- **Citations (10):** which sources the engines cite (the website, Google, Yelp, Reddit, local press). This tells the owner where to fix things.

**Honesty rules, consistent with `AGENT_EXPERIENCE.md`:**
- API answers aren't identical to what a person sees in the consumer apps, and answers vary run to run. Label the result "a snapshot of how these AI engines answered today," not a ranking.
- The quick scan runs each prompt once. The full report runs each prompt 3 times and reports how consistent the answers were.
- Never invent a mention. Store the raw answer text and citations so every claim on the report can be traced.

### What the owner sees

- One headline **AI Readiness Score** (the average of the two halves), with two dials: Agent-Ready and AI Search Visibility.
- **Top 3 fixes**, ranked by impact and effort, written in plain business language. For example: "ChatGPT lists your hours as closing at 5pm; your site says 8pm." Each fix maps to something BrighterBiz can implement.
- Two CTAs: **"Get my AI plan"**, which opens the chat with the scan preloaded, and **"Have us fix these"**, which opens the consult modal with the fixes attached to `selectedRecommendations`.

### Quick score vs. full report

| | Quick score (free, no email) | Full report (email) |
|---|---|---|
| Agent-Ready | All checks | All checks plus evidence for each |
| AI Visibility | 2 engines, brand prompts | 4 engines, brand and category prompts, 3 runs |
| Time | ~20–30s | ~60–90s, emailed or reactive |
| Output | Two dials and top 3 fixes | Full checklist, competitors named, citations, shareable link |

---

## Where it lives

1. **Landing page: `ScoreWidget`.** Add a "Score my business" entry next to the existing chat in the hero, or as its own section after `HowItWorks`. Inputs: website URL, business name, and city. Results reveal step by step: checking crawlers, reading your site, asking ChatGPT, and so on. This matches the thinking-row style already in the chat.
2. **Report page: `/score/[id]`.** A shareable page with an OG image showing the score. It works as a referral loop because owners forward it to partners or their web person. It's also the target for search-friendly copy on `/score`.
3. **Inside the chat: a `scoreBusiness` tool.** After `researchBusiness` finds a website, run the Agent-Ready audit and render a `ScoreCard` alongside `FindingsNote`. Its gaps become grounded "missing" items for the recommendations. AI Visibility can be offered as a follow-up chip ("See how you show up in ChatGPT") so it doesn't slow down the first plan.
4. **Later: an embeddable widget.** A `<script>` or iframe version that partners (web agencies, chambers of commerce, POS resellers) can drop on their sites. This is Phase 3 and depends on the scan API being stable.

Per `AGENTS.md`, step 3 is a change to the agent experience. Update `AGENT_EXPERIENCE.md`, `src/lib/prompts.ts`, the tool schema in `src/lib/chat-tools.ts`, and the evaluation scenarios in the same change. Put the deterministic scoring in code, not in the prompt.

---

## How to build it

### Module layout

```
src/lib/scan/
  safe-fetch.ts        URL normalization, SSRF guard, size and time limits
  site-audit.ts        robots, sitemap, llms.txt, HTML + JSON-LD parsing, provider fingerprints
  providers.ts         booking/ordering/agent-protocol fingerprints (one config, easy to update)
  ai-visibility.ts     engine adapters + prompt set + answer grading
  scoring.ts           pure, versioned scoring (RUBRIC_VERSION) + top-fixes ranking
  types.ts             ScanInput, SiteAudit, VisibilityResult, ScoreReport
```

### Data and orchestration (Convex)

- A new `scans` table with `domain`, `businessName`, `city`, `vertical`, `status`, `stepsCompleted`, `siteAudit`, `visibility`, `scores`, `rubricVersion`, `email?`, `createdAt`, and indexes `by_domain` and `by_createdAt`.
- A Convex **action** runs the scan and writes progress to the scan row after each step. The client subscribes with `useQuery`, which gives the live reveal without building streaming.
- Cache results per domain for 7 days, and re-use a recent scan instead of paying again.
- Link scans to `consultationRequests` with an optional `scanId`, so the team sees the score when a lead comes in.

### Safety and cost

- **SSRF guard:** these requests fetch user-supplied URLs from the server. Allow only http and https, resolve DNS and block private, loopback, and link-local IPs, cap redirects, limit responses to about 2 MB, and time out after 8 seconds.
- **Rate limits:** per IP and per domain. The quick scan costs roughly $0.02–0.10 and the full report roughly $0.20–0.60, depending on engines and runs. Measure this in Phase 0.
- **HTML parsing:** add one lightweight parser such as `cheerio`. Don't use a headless browser in Phase 1.
- **Server-rendered check:** compare key facts in the raw HTML against what the page claims. Full JavaScript rendering waits for Phase 3.

### Phase 3 extras

- **Live agent test.** Run a browser agent (for example in Vercel Sandbox, or through Browserbase or Stagehand) that tries "find the next available appointment" or "add a burrito to the cart" and stops before submitting. Record a short replay. This is the most persuasive proof of agent readiness, and also the most expensive and least reliable, so it belongs in the full report only.
- **Weekly monitoring.** Re-scan and email when the scores change. This is where a subscription, and possibly the spin-out, starts.

---

## Phasing

| Phase | Scope | Rough effort |
|---|---|---|
| 0 | Rubric, provider list, hand-score 10 real local businesses, measure cost per scan | 1–2 days |
| 1 | Agent-Ready scan, `scans` table, landing `ScoreWidget`, `scoreBusiness` in chat, guide + prompt + eval updates | ~1 week |
| 2 | AI Visibility across 4 engines, email-gated full report, `/score/[id]` share page and OG image, consult handoff with fixes | 1–2 weeks |
| 3 | Live agent test, weekly monitoring, embeddable partner widget, spin-out decision | Later |

Ship Agent-Ready first. It's deterministic, cheap, fast, easy to verify, and maps directly onto recommendations the chat already makes (AI receptionist, booking agent). AI Visibility is the stronger hook but has more cost, variance, and honesty work, so it lands second on top of the same pipeline.

## Success metrics

- Landing: share of visitors who start a scan, and share who finish it.
- Funnel: share of scans that continue to "Get my AI plan," and share that request a consultation.
- Quality: hand-checked scan accuracy on a sample of 20 businesses, kept at 90% or higher. Track false "missing" findings in particular.
- Cost per completed scan, and cache hit rate.

## Open decisions

- **Name:** "AI Readiness Score" for the combined number, or brand the two halves separately ("Agent-Ready" and "AI Visible").
- **Gate:** whether the full report needs an email, or the whole thing stays free with the consult as the only ask.
- **Placement:** whether the widget sits inside the hero next to the chat, or gets its own section and nav item.
- **Vertical focus for launch:** restaurants, salons, and home services give clean booking and ordering checks. Starting with those keeps the rubric sharp.
