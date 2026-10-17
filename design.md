# BrighterBiz.ai — Design Specs

Living design reference for the current product UI. Source of truth for tokens is `brighterbiz-ai/src/app/globals.css` and `brighterbiz-ai/src/app/layout.tsx`.

---

## 1. Product & positioning

| | |
| --- | --- |
| **Product** | BrighterBiz.ai — free AI tool recommendations for small businesses |
| **Primary job** | Describe a business → get a prioritized AI-native plan (tools, cost, time, difficulty) |
| **Tone** | Clear, calm, practical — not “AI theater” |
| **Stack** | Next.js 15 App Router, React 19, Tailwind CSS v4, Framer Motion, Lucide icons |
| **Themes** | Light + dark (class-based `.dark`) |

---

## 2. Design principles

1. **One accent only** — Cobalt for emphasis; never stack blue/violet/neon “AI” glows.
2. **Restraint over decoration** — Atmosphere via light texture or soft accent wash, not floating orbs.
3. **Honest waiting** — Indeterminate progress + status copy; no fake percentages that stall at 90%.
4. **One continuous flow** — Landing submit → results analyzing → results. No double wait rituals.
5. **Motion with purpose** — Short ease-out on enter; `transform`/`opacity` only; respect `prefers-reduced-motion`.
6. **Asymmetry over template SaaS** — Prefer split heroes and zig-zag sections over centered stacks and equal 3-column card rows.
7. **Press feedback** — Interactive controls use `active:scale-[0.97]` (~160ms).
8. **No emoji as UI** — Lucide (or equivalent vector icons) only.

---

## 3. Color system

Colors are stored as space-separated RGB channels and consumed as `rgb(var(--token))`.

### Semantic surfaces & text

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--color-bg-primary` | `255 255 255` | `18 18 18` | Page / card surface |
| `--color-bg-secondary` | `250 250 249` | `24 24 27` | Alternating sections |
| `--color-bg-tertiary` | `244 244 245` | `39 39 42` | Inputs, chips, muted fills |
| `--color-bg-hover` | `244 244 245` | `45 45 48` | Hover fills |
| `--color-bg-active` | `228 228 231` | `63 63 70` | Pressed fills |
| `--color-ink` | `24 24 27` | `244 244 245` | Charcoal / inverse ink (not pure `#000`) |
| `--color-text-primary` | `24 24 27` | `244 244 245` | Headlines, body emphasis |
| `--color-text-secondary` | `113 113 122` | `161 161 170` | Supporting copy |
| `--color-text-tertiary` | `161 161 170` | `113 113 122` | Meta, hints |
| `--color-text-inverse` | `250 250 249` | `24 24 27` | Text on ink surfaces |
| `--color-border-primary` | `228 228 231` | `39 39 42` | Default borders |
| `--color-border-secondary` | `212 212 216` | `63 63 70` | Stronger / hover borders |
| `--color-border-focus` | accent | accent | Focus rings |

### Accent (single brand color)

| Token | Light | Dark |
| --- | --- | --- |
| `--color-accent` | `29 78 216` (blue-700) | `96 165 250` (blue-400) |
| `--color-accent-muted` | `219 234 254` (blue-100) | `30 58 138` (blue-900) |

**Utility classes:** `text-accent`, `bg-accent`, `bg-accent-muted`, `border-accent`, `bg-ink`, `text-ink`, plus semantic `bg-primary` / `text-secondary` / etc.

### Primary actions (buttons)

Primary CTAs use **zinc ink**, not accent fill:

- Light: `bg-zinc-950` / white text  
- Dark: `bg-zinc-100` / zinc-950 text  

Accent is for labels, links, icons, focus, and italic emphasis — not for filling the main button.

### Category tints (results cards)

Used sparingly for scanability (paired with text labels):

| Category cue | Classes (approx.) |
| --- | --- |
| Marketing | amber |
| Analytics | sky |
| Operations | zinc |
| Automation | emerald |
| Customer | rose |
| Sales | orange |
| Finance | teal |

### Forbidden

- Purple / violet / blue neon gradients and orb glows  
- Pure `#000000` as a surface (use zinc-950 / `--color-ink`)  
- Multiple competing accent hues in chrome  

---

## 4. Typography

Loaded via `next/font/google` in `layout.tsx`.

| Role | Family | CSS variable / class | Weights | Use |
| --- | --- | --- | --- | --- |
| Body / UI | **Outfit** | `--font-sans` (default) | variable | Paragraphs, nav, forms |
| Section titles | **DM Sans** | `--font-display` → `.font-display` | 500–800 | `h2`/`h3`, card titles |
| Marketing hero | **Sora** | `--font-hero` → `.font-hero` | 600–800 | Landing / results `h1` |
| Accent italic | **Instrument Serif** | `--font-accent` → `.font-accent` | 400 italic | One stressed word in headlines |

### Type scale (common patterns)

| Element | Typical classes |
| --- | --- |
| Hero H1 | `text-4xl sm:text-5xl` (+ `font-hero`, `tracking-[-0.035em]`, `leading-[1.05–1.08]`) |
| Section H2 | `text-3xl md:text-4xl` (+ `font-display`, `tracking-[-0.02em]`) |
| Card / step title | `text-lg`–`text-xl` (+ `font-display`) |
| Body | `text-base` / `text-sm`, `leading-relaxed`, often `max-w-[36ch–65ch]` |
| Eyebrow | `text-xs tracking-[0.18em] uppercase text-accent font-semibold` |
| Meta | `text-xs` / `text-[11px]`, `tabular-nums` for costs/times |

**Banned for this product:** Inter as the primary UI font.

---

## 5. Layout & spacing

| Spec | Value |
| --- | --- |
| Full-height sections | `min-h-[100dvh]` (never `h-screen` for heroes) |
| Content width | Landing marketing: up to `max-w-6xl`; results chat: **`max-w-3xl`** (reading measure) |
| Page gutters | `px-4` → `sm:px-6` → `lg:px-8` |
| Section vertical rhythm | ~`py-20 md:py-28` |
| Radius scale | sm 6 / md 8 / lg 12 / xl 16 (`--radius-*`) |
| Cards / form shells | `rounded-2xl` (16px) |
| Header pill | `rounded-full` floating bar |
| Grid | Prefer CSS Grid (`md:grid-cols-12`) over flex percentage math |
| Mobile | Stack to single column `< md`; touch targets ≥ 44px |

### Header chrome

- Fixed floating pill: `bg-primary/90 backdrop-blur-lg`, inset highlight, logo + nav + theme + CTA  
- Logo mark: Lightbulb in zinc ink circle  

---

## 6. Motion

### Curves & durations

| Token / rule | Value |
| --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Micro / press | ~**160ms** |
| UI enter | ~**200–350ms** |
| Stagger | **30–60ms** between items (cap total delay ~200ms) |
| Animate | **`transform` + `opacity` only** |
| Avoid | Animating `height` / `width` / `top` / `left`; `transition: all` |

### Patterns in product

| Context | Behavior |
| --- | --- |
| Section enter | Once (`triggerOnce: true`); fade + small `y` (~8–10px) |
| Buttons | `active:scale-[0.97]` |
| Landing → chat | `ChatHandoff` overlay fades in (200ms) and slides the user bubble up (~340ms) before navigating; skipped under reduced motion |
| Thinking | "Thinking…" with `.text-shimmer` and a quiet status mark; steps sit on a thin rail and collapse to "Thought for Ns" when the answer starts |
| Chat cards | Fade + small `y` as each card's tool input streams in; skeletons hold the remaining slots |
| New messages | User bubbles slide in; the first message skips its entrance (the handoff already showed it) |
| Reduced motion | Drop travel / loops; keep opacity/color; `useReducedMotion()` in Framer components |

### Waiting UX

1. Landing form: brief “Starting analysis…” plus the chat handoff, then navigate — **no fake progress bar**.  
2. Results: the model's own thinking steps stream first, then cards stream in with skeletons for unfilled slots.  
3. Errors: an assistant message with the user-facing error + **Try again** (regenerates the last turn).  
4. Empty recommendations: assistant message with guidance + **Try again**.

---

## 7. Components (current)

| Component | Path | Notes |
| --- | --- | --- |
| Button | `components/ui/button.tsx` | Variants: primary, secondary, ghost, destructive, outline, link; sizes sm–xl, icon |
| Accordion | `components/ui/accordion.tsx` | FAQ; opacity/height open with Framer |
| Card | `components/ui/card.tsx` | Generic card shell |
| ChatShell | `components/chat/ChatShell.tsx` | Message list, auto-scroll, retry and empty states |
| UserMessage / AssistantMessage | `components/chat/` | Right-aligned `bg-tertiary` bubble / avatar + unboxed reply with `aria-live` |
| ThinkingBlock | `components/chat/ThinkingBlock.tsx` | Collapsible model-written steps |
| RecommendationCard(Group) | `components/chat/` | `surface-card` cards in a 2-col (`lg`) grid; actions: Tell me more, Setup, Swap; "Swapped out" state |
| SuggestionChips | `components/chat/SuggestionChips.tsx` | Pill follow-ups under the latest reply; hide once asked |
| ConsultationCard | `components/chat/ConsultationCard.tsx` | Ink CTA after the first plan; opens `ConsultationModal` |
| ChatComposer | `components/chat/ChatComposer.tsx` | Sticky bottom input; Enter sends, Shift+Enter newline, stop while streaming, turn-limit notice |
| MessageMarkdown | `components/chat/MessageMarkdown.tsx` | Streamdown with app typography; no tables, code blocks, or headings above h3 |
| EnhancedForm | `components/EnhancedForm.tsx` | Hero textarea + submit; validation 10–500 chars |
| ProgressTracker / IndeterminateProgressBar | `components/ProgressTracker.tsx` | Prefer indeterminate for waits |
| ThemeToggle | `components/ThemeToggle.tsx` | Light/dark; accent focus ring |
| FloatingConnectButton | `components/FloatingConnectButton.tsx` | Scroll-gated; expands to consult CTA |
| Footer | `components/Footer.tsx` | Links + social |
| SectionWrapper | `components/SmoothNavigation.tsx` | In-view once animation |

### Button sizes

| Size | Height | Padding |
| --- | --- | --- |
| sm | 36px (`h-9`) | `px-3` |
| md | 40px (`h-10`) | `px-4` (default) |
| lg | 44px (`h-11`) | `px-6` |
| xl | 48px (`h-12`) | `px-8` |
| icon | 40×40 | — |

---

## 8. Page specs

### Landing (`/`)

| Zone | Spec |
| --- | --- |
| Hero | **Asymmetric**: copy left (`lg:col-span-5`), form right (`lg:col-span-7`). Promise is a conversation: four recommendations, then follow-ups. Primary action is **See my plan**. Header pill stays **Try For Free**. |
| First viewport | Brand eyebrow + H1 + short support + trust line + form — no stats strip in hero |
| How it works | Zig-zag numbered steps (`01`–`03`) with product stills: composer, thinking + cards, follow-up + free 30-minute consult. The only section that looks like the product. Not three equal cards |
| Examples | Asymmetric grid of other trades (restaurant, studio, dental). Outcome first, tool second. No chat chips |
| FAQ | Left-aligned intro + accordion. Covers follow-ups, swap, the 10-turn session, and that the description is not stored as an account |
| Final CTA | Ink band, asymmetric copy + **See my plan** |

### Results chat (`/results`)

| Spec | Value |
| --- | --- |
| Width | `max-w-3xl`, `space-y-8` between messages |
| First turn | User bubble (business description) → thinking steps → one-line intro → 4 cards → consult card → suggestion chips |
| Sort | The model orders cards Easy → Advanced; no client re-sort (avoids reordering when streaming ends) |
| Cards | Icon + title + category tint + description + tools + quiet meta row (difficulty icon, time, cost) + action row |
| Difficulty icons | Lucide: CheckCircle2 / Hexagon / Star |
| Follow-ups | Text answers in markdown, under ~200 words; swaps return one replacement card |
| Guardrails | 10 user turns per session (client + server), 1,000-char messages, history trimmed to the plan + recent messages; off-topic requests get a short redirect |
| Chrome | Sticky composer at the bottom; floating consult; scroll-to-top only after ~480px scroll (raised above the composer below `lg`) |

---

## 9. Iconography

- Library: **Lucide React**  
- Structural icons only (no emoji)  
- Brand mark: `Lightbulb` in ink circle  
- Prefer consistent stroke; keep icons decorative with `aria-hidden` when a text label exists  
- Icon-only controls require `aria-label`

---

## 10. Accessibility checklist

- [ ] Focus rings visible (`focus-visible:ring-*`, accent or zinc)  
- [ ] Contrast ≥ 4.5:1 for body text on surfaces  
- [ ] Labels on inputs (not placeholder-only)  
- [ ] Errors near fields / `role="alert"` where appropriate  
- [ ] `prefers-reduced-motion` honored for Framer + CSS loops  
- [ ] Touch targets ≥ 44px on mobile  
- [ ] `min-h-[100dvh]` for stable mobile viewport  
- [ ] Form inputs `text-base` / 16px on mobile to avoid iOS zoom  

---

## 11. Do / Don’t

| Do | Don’t |
| --- | --- |
| Use emerald as the only accent | Reintroduce blue/violet AI glows |
| Use zinc-950 / ink for primary CTAs | Fill primary buttons with accent green by default |
| Prefer skeletons for loading | Centered spinner as the only wait UI |
| Animate opacity/transform | Animate layout (`height`/`width`) for chrome |
| Gate scroll-to-top | Always-on competing floating buttons |
| Keep results measure aligned | Mix `max-w-4xl` hero with `max-w-7xl` grid |
| One stressed italic word in headlines | Serif for all UI / dashboard chrome |

---

## 12. File map

```
brighterbiz-ai/
├── src/app/
│   ├── globals.css          # Tokens, utilities, motion, skeletons
│   ├── layout.tsx           # Fonts + ThemeProvider
│   ├── page.tsx             # Landing
│   ├── results/page.tsx     # Chat results (useChat)
│   └── api/chat/route.ts    # streamText with think + presentRecommendations tools
├── src/components/          # Shared UI + marketing sections
│   └── chat/                # Chat UI (shell, messages, cards, composer)
├── src/lib/                 # Prompts, tools, recommendation types, chat limits
└── src/providers/
    └── theme-provider.tsx   # Light / dark
```

---

## 13. Change log (design)

| Date | Change |
| --- | --- |
| 2026-09 | Overhaul: emerald accent, Outfit body, asymmetric landing, honest wait UX, quieter motion, aligned results layout |
| 2026-10 | Results become a streaming chat: thinking steps, in-chat cards with actions, suggestion chips, consult card, free-form composer with turn limit |
| 2026-10 | Landing copy matches the chat: follow-ups, swap, and a session — not a one-shot list |

When changing visual language, update **this file** and `globals.css` together.
