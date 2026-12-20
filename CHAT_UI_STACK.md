# Chat UI tech stack

The chat UI is built on the **Vercel AI SDK** (`ai` v7), with Next.js App Router on both sides of the stream. The transcript itself is custom React. shadcn supplies the scroll container, a few primitives, and the consult sheet.

## SDK

- **`ai`** (`^7.0.142`) — server streaming via `streamText`, `DefaultChatTransport`, and `createUIMessageStreamResponse`
- **`@ai-sdk/react`** (`^4.0.146`) — client hook `useChat` on the results page
- **`@ai-sdk/openai`** (`^4.0.95`) — model provider; the chat route calls `openai('gpt-6-luna')`

## App stack

- **Next.js 15** (App Router, Turbopack in dev) and **React 19**
- Chat lives at `/results`, with the stream endpoint at `/api/chat`
- Styling is **Tailwind CSS 4**, with CSS variables from `src/app/globals.css`
- Icons are **lucide-react**
- Motion is **framer-motion** (`useReducedMotion` turns entrance animation off)
- Assistant prose is **streamdown**
- Tool definitions and UI message types are local, in `src/lib/chat-tools.ts`
- shadcn is configured in `brighterbiz-ai/components.json`: New York style, neutral base, CSS variables, alias `@/components/ui`

## What the user experiences

The chat is one session that starts on the landing page and continues on `/results`. There is no account. The business description lives in the URL and in the message list held by `useChat` in the browser.

### Starting a plan

The owner types a business description on the home page (or submits the detailed profile form). If motion is allowed, `ChatHandoff` covers the page for about 420ms with the same user bubble and “Working on your plan” row the results screen will show, then the app navigates to `/results?business=...`. A detailed profile also passes `structured=true` and a `formData` query param. Reduced motion skips the overlay and navigates immediately.

On `/results`, the page reads that description and sends it as the first user message. The bubble is right-aligned. If the description came from the detailed form, a caption above it names the business, type, and “detailed profile”. The composer is locked and reads “Your plan is on the way…”. The only actions are Stop, New Search, the theme toggle, and the floating consult button.

Until the model’s first token arrives, the transcript shows a pending assistant row: the lightbulb mark, the label “Working on your plan”, and typing dots. That row is not a real message yet. It exists because `useChat` status is `submitted` and the last message is still the user.

### A thin description

If the description has neither a business name plus a place, nor a website, the model does not research or recommend. It calls `askForDetails` and the UI shows one sentence: “What’s the business name and city, and do you have a website?” The composer unlocks so they can answer. A greeting (“hi”, “hello”) is handled as plain text with no tools, and the composer stays locked until a real plan or that question exists.

### A full first plan

When there is enough to look the business up, the turn is a fixed sequence of tool calls and almost no free text. The UI paints each tool as its arguments stream in:

1. **Thinking.** The pending row is replaced by the real assistant message. While `think` is streaming, the label stays “Working on your plan”. The observation lines are not shown yet. When the rest of the answer starts, thinking collapses to “Worked for 12s” (or however long since the turn started). The user can expand that to read the 3–5 short observations.
2. **Lookup.** `researchBusiness` is invisible. The user does not see a search query or a spinner for it. The wait is still the thinking row, because thinking stays active until findings or cards begin.
3. **Findings.** A short note appears as soon as `presentFindings` has a summary: one sentence, then “Already in place.” and “Missing.” when those lists have text. If the lookup returned sources, a “Used N sources” trace opens under the note, each row a link. If nothing public was found, the UI ignores the model’s summary and shows a fixed sentence: “We couldn’t find a public website, listing, or social profile, so this is based on what you told us.”
4. **Cards, while they are still being written.** The heading reads “Our top AI opportunities for {business}” with a count of 0 until the tool finishes. Each recommendation appears as soon as it has a title and a category, even if cost and KPI fields are still streaming. Empty slots up to five (one, on a swap) render as shimmer skeletons. Cards are collapsed. Opening one shows the approach, the example line, “Validate first”, and an assumptions/safeguards disclosure. Action buttons are withheld until the tool result is final, so a half-written card cannot be swapped or sent to a consult.
5. **The finished plan.** Skeletons disappear. The heading count becomes the real number. Under the accordion: an “At a glance” table (title, monthly cost, KPI), a “Built for how you work” block when the operating tool is complete, one extra website opportunity, and a “Where to start” card for the first idea with a “Contact us about this” button.

The composer then switches to “Ask a follow-up about your plan…”.

### Follow-ups

The session allows 10 user messages, including the original description. At 3 left, a line under the composer counts them down. At 0, the field is replaced by the turn-limit copy and “Request a free consult”.

Card and chip clicks do not open a free-text box. They send a fixed sentence so the model and the UI can recognize the intent:

- **More info** sends `Tell me more about "{title}".` The model answers in prose (no new cards), under 200 words, and ends by offering Contact us or two other ideas. Under that answer, chips appear: Contact us, and More ideas.
- **More ideas** sends a sentence asking for two other ideas besides that title and the current plan. The model answers in text and does not call `presentRecommendations`. The chip row switches to the “more ideas” offer, which only shows Contact us.
- **Swap** sends `"{title}" isn't a fit for us. Can you swap it for a different recommendation?` The model thinks briefly (“Thinking…”, then “Thought for Ns”) and streams a single replacement card plus a one-sentence intro. The old card stays in the earlier message, dimmed, with a “Swapped out” pill. The consult form and the glance table use the updated plan, not the dimmed card.
- A typed question is answered in markdown. Streamdown reveals it while the turn is still streaming (`isAnimating`), then settles. The model is told not to redraw the plan header or the summary table; those only come from tool fields.

Enter sends. Shift+Enter adds a line. The field grows up to 160px and caps at 1,000 characters. While a response is in flight the send button becomes Stop, which aborts the `useChat` request.

### When something fails

A stream error replaces the in-progress answer with the server’s user-facing sentence (“Invalid OpenAI API key…”, “OpenAI API quota exceeded…”, or the generic “We could not generate recommendations…”) and a Try again button. Try again calls `regenerate()` when a message already exists, or resends the business description if the first request never produced one. If the model finishes without findings, a question, recommendations, or any text, the UI says it could not put a plan together and offers the same retry. A `presentRecommendations` tool that returns `output-error` shows a short red line inside that message instead of cards.

### Consult

Contact us, the plan summary, the operating-tool block, the floating button, and the turn-limit state all open `ConsultationModal`. The sheet is prefilled with the business description and the current plan (ranked ideas, plus the operating tool when one exists). A card-level Contact us preselects that title. Submitting the sheet does not send another chat message.

## How a turn renders

`src/app/results/page.tsx` owns the session. `useChat` from `@ai-sdk/react` holds `messages`, `status`, `error`, `sendMessage`, `regenerate`, and `stop`. The transport is `DefaultChatTransport`, posting to `/api/chat` with `formData` in the body when the detailed profile was used.

The page is a full-height column:

1. A custom header (logo, theme toggle, New Search).
2. `ChatActionsProvider`, which gives every card and the composer the same `sendAction`, `openConsultation`, `canSend`, and the current plan.
3. `ChatShell`, the transcript.
4. `ChatComposer`.
5. `FloatingConnectButton` and `ConsultationModal`.

`status` is the clock for the screen:

| Status | What is on screen |
| --- | --- |
| `submitted` | Request is in flight and no assistant parts have arrived. If the last message is the user, `ChatShell` appends a placeholder assistant row with an empty thinking block. Composer shows Stop. |
| `streaming` | An assistant message exists and its `parts` array grows. The placeholder is removed. The last assistant message is marked active, so thinking, skeletons, and markdown stay in their “still arriving” state. |
| `ready` | The turn is done. Thinking collapses to a duration, cards show actions, follow-up chips can appear, Stop becomes Send. |
| `error` | `ChatShell` appends an assistant row whose only child is the retry notice. |

The first send is deferred with `setTimeout(0)` so React Strict Mode’s fake unmount does not abort the request. `startedAt` is set when a turn begins and passed only to the active message, which is how “Worked for Ns” is measured.

### Message parts

The SDK streams a UI message. Each assistant message is an ordered `parts` list. Tool calls show up as `tool-{toolName}` parts with a state (`input-streaming`, then `input-available`, then `output-available` or `output-error`) and a partial `input` object that fills in as JSON arrives. `AssistantMessage` switches on `part.type` and renders in that order, so the screen matches the model’s call order.

| Part | While it is streaming | When it is done |
| --- | --- | --- |
| `tool-think` | Active `ThinkingBlock`. Steps are stored but hidden until the user expands after the turn. Stays active until a later part is an answer (findings, cards, a question, or text). | Collapsed label with the elapsed time. Expand shows the step lines. |
| `tool-researchBusiness` | Rendered as nothing. | Still nothing. `FindingsNote` reads this part’s `output.sources` when it draws the trace. |
| `tool-presentFindings` | `FindingsNote` from the partial input: summary, has, missing. | Same note. Sources attach only if research output is available and non-empty. A miss forces the empty-search sentence. |
| `tool-askForDetails` | The question text, once `input.question` is non-empty. | Same question. Its presence is what unlocks the composer before any cards exist. |
| `tool-presentRecommendations` | Cards from `input.recommendations` that already have a title and category, plus skeletons for the rest. No actions, no table, no “where to start”. | `output.recommendations` after the server `execute` normalizes titles. Digest, operating tool, website opportunity, and the start card appear. |
| `text` | `MessageMarkdown` with `isAnimating` while this message is the active turn. Empty text is skipped. | Same markdown, animation off. |

`ChatShell` decides thinking copy from history, not from the model. The label is “Working on your plan” until some earlier assistant message already contains finished recommendations. After that, later turns say “Thinking…”. One exception: if the assistant already asked for details and the user’s latest line is a short aside (“thanks”, “what do you mean”), the next wait is treated as a reply, not a new plan.

Follow-up chips are not a tool. After a turn is idle, `ChatShell` looks at the previous user message. If it matches the More info or More ideas sentence exactly, it renders `FollowUpChips` under that answer. A later “more ideas” send upgrades the earlier chip row so it does not keep offering another round.

Scroll is the shadcn message scroller with `autoScroll={false}` and `defaultScrollPosition="last-anchor"`. Each user message is a scroll anchor. A button jumps back to the latest anchor. User bubbles, chips, and new cards fade up 8px unless the user prefers reduced motion. The first user bubble does not animate, so it matches the landing handoff.

### The plan the rest of the page trusts

The transcript keeps every card set. The live plan is computed separately by `getCurrentPlan` in `src/lib/chat-plan.ts`. It walks every finished `presentRecommendations` part: a full set replaces the plan, a one-card swap with `replacesTitle` overwrites that title in place and records it as replaced. The composer gate, the glance table on the original plan message, the “Swapped out” styling, and the consult sheet all read that derived plan. The original message on screen does not rewrite itself when a later swap arrives; only the replaced styling and the shared plan change.

## Behind the scenes

Each send is `POST /api/chat`. The route is a Next.js App Router handler with `maxDuration` of 60 seconds.

### What the route checks

The body is `{ messages, formData }`. The route rejects an empty list, more than 10 user turns (429), a latest user message over 1,000 characters (413), and a missing `OPENAI_API_KEY` (500). Those JSON errors are what the retry notice parses and displays.

### What the model is asked to do

`streamText` runs `openai('gpt-6-luna')` with `reasoning: 'none'`, up to 8,000 output tokens, and the instructions from `buildChatInstructions(formData)`. The detailed profile, when present, is appended as a “Business profile” section. The model does not get a separate system of UI components. It is told to call tools and to avoid writing the header, table, and tool blocks itself, because the React tree builds those from tool fields.

History is trimmed before it is converted to model messages. If the thread is longer than 14 messages, the model still sees the first two (the original description and the first reply), every message that contains `presentRecommendations`, and the latest 12. That keeps swaps and cost questions tied to the cards without sending the whole session.

Tools are created fresh per request in `createChatTools()`. They run on the server as the model calls them. The model can take several steps. The route stops the loop when `askForDetails` has been called, when `presentRecommendations` has been called, or after 6 steps. A normal plan is therefore one turn: think, research, findings, recommendations, then stop. A thin description stops at the question. A prose follow-up often never calls a tool and ends as text.

### The five tools

- **`think`** — input is 2–5 short strings. `execute` only returns the count. The strings are what the collapsed thinking row reveals.
- **`askForDetails`** — input is one question. Calling it ends the turn. No research, no cards.
- **`researchBusiness`** — runs at most once per request (`didSearch`). A second call in the same turn returns no sources. The real lookup is `searchBusiness` in `src/lib/business-search.ts`: a separate `generateText` on `gpt-6-luna` (`reasoning: 'low'`) with OpenAI hosted web search (`searchContextSize: 'medium'`, city when the model passed one). The chat model never searches the web itself. It only receives up to five sources, each with a title, url, and a snippet cut to 220 characters. A failed or empty search returns `{ found: false, sources: [] }`, and the instructions require the empty-search sentence.
- **`presentFindings`** — echoes its input. The UI is responsible for refusing invented public facts: sources on screen come from the research tool output, and a miss replaces the summary.
- **`presentRecommendations`** — the gate for a plan. `execute` throws unless a new plan has 5–7 recommendations or a swap has exactly 1. Titles are passed through `withAiTitle`. The operating tool is kept only when it has a title, a reason, what the AI does, and at least three “holds” lines. The website opportunity is kept only when it has a title and description. Both are dropped on a swap. That validated object is `part.output`, which is why actions and the table wait for `output-available`.

### How the stream gets back to the page

`streamText` returns a model stream. `toUIMessageStream` turns it into UI message chunks, passing the original messages so the client can reconcile them, and mapping thrown errors through `toUserFacingError`. `createUIMessageStreamResponse` sends that as the HTTP response. `useChat` appends chunks onto the latest assistant message, which re-renders `ChatShell`. Partial tool JSON is why a card can appear before its monthly cost does, and why the thinking row can be on screen before findings exist.

Nothing about the session is written to a database by this route. Refreshing `/results` starts a new `useChat` state. The business description is still in the query string, so the page sends it again and runs a new first turn.

## shadcn components

Installed UI lives in `src/components/ui`. The live chat uses a short list of them. Most of the transcript is custom markup with shared classes (`surface-card`, `ink-pill`, `user-bubble`).

### Used in the transcript

- **Message scroller** (`message-scroller.tsx`) — the one official `@shadcn/react` primitive. `ChatShell` uses `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, and `MessageScrollerButton`. Auto-scroll is off; the scroll button uses the local `Button` and a lucide arrow.
- **Button** (`button.tsx`) — shadcn button (`class-variance-authority` + Radix `Slot`). Used for “Try again” and inside the message scroller. Card actions and the composer use plain `<button>` elements instead.
- **Accordion** (`accordion.tsx`) — a local accordion in the shadcn folder. It is not the Radix accordion. Recommendation cards use `Accordion`, `AccordionItem`, `AccordionTrigger`, and `AccordionContent`, and the group keeps only one item open.
- **Table** (`table.tsx`) — local shadcn-style table (`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`). Used for the plan digest.
- **Trace** (`trace.tsx`) — local step list. Collapsible rows use `radix-ui` `Collapsible`. `Sources` uses `Trace`, `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent`, `TraceIcon`, `TraceLine`, and `TraceTitle` for research links.

### Used by the consult sheet on the same page

`ConsultationModal` is the results-page consult form. It uses:

- **Sheet** (`sheet.tsx`) — Radix Dialog styled as a side sheet (`Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose`)
- **Input**, **Label**, **Textarea**
- **Button**
- **react-hook-form**, **zod**, and `@hookform/resolvers` for validation

`FloatingConnectButton` also uses `Button`.

### In the UI folder, not on the live chat path

These exist for other screens or for demos:

- `message.tsx` and `bubble.tsx` — only `SourcesDemo` and `ReasoningDemo`
- `dialog.tsx`, `card.tsx`, `border-beam.tsx`, `switch.tsx`, `stats-05.tsx`

`ConsultationCard` is a custom consult pill and is not mounted by the results page. The composer and plan cards open `ConsultationModal` directly.
