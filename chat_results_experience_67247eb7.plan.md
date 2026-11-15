---
name: Chat results experience
overview: "Replace the /results grid with a chat interface like ChatGPT's: the user's description becomes the first message, the assistant streams short business-specific thinking steps, then presents recommendation cards inside the conversation. The work is split into four sprints, each shippable on its own."
todos:
  - id: s1-deps-lib
    content: "Sprint 1: Install AI SDK packages; extract Recommendation types/schema/helpers to src/lib/recommendations.ts and prompts to src/lib/prompts.ts"
    status: pending
  - id: s1-api
    content: "Sprint 1: Build /api/chat with streamText, think + presentRecommendations tools, error mapping"
    status: pending
  - id: s1-ui
    content: "Sprint 1: Build ChatShell, UserMessage, AssistantMessage, ThinkingBlock, RecommendationCard(Group)"
    status: pending
  - id: s1-results
    content: "Sprint 1: Rewrite results/page.tsx on useChat with auto-send, retry, ConsultationModal wiring; verify build/lint"
    status: pending
  - id: s2-transition
    content: "Sprint 2: Landing-to-chat layoutId transition with reduced-motion fallback"
    status: pending
  - id: s2-actions
    content: "Sprint 2: Card actions (tell me more, setup, swap), SuggestionChips, ConsultationCard, markdown rendering"
    status: pending
  - id: s3-composer
    content: "Sprint 3: Enable free-form composer with stop, on-topic prompt, turn and history caps"
    status: pending
  - id: s3-cleanup
    content: "Sprint 3: Optional estimateCosts tool, analytics events, remove old API route and openai dep, update design.md"
    status: pending
  - id: s4-persist
    content: "Sprint 4 (optional): Supabase persistence, shareable /results/[id], PostHog A/B flag"
    status: pending
isProject: false
---

# Chat-style results experience

## Goal

When a user submits their business description, they land in a chat view instead of a page of four cards:

1. Their description appears as the first user message.
2. The assistant streams a collapsible "Thinking" block with 3-5 short observations about the business.
3. The assistant writes a one-line intro, then shows recommendation cards inside its reply.
4. Card actions and suggestion chips let the user keep going. Free-form chat arrives in Sprint 3.

## Decisions already made

- **Follow-ups:** full conversation, phased in across the sprints.
- **Thinking:** the model writes its own short steps through a `think` tool. Native reasoning stays off (`reasoning_effort: "none"`), so speed is close to today's.
- **Route:** the chat replaces [brighterbiz-ai/src/app/results/page.tsx](brighterbiz-ai/src/app/results/page.tsx) in place. The `/results?business=...` URL and the landing page's `router.push` don't change.
- **Saving conversations:** deferred to Sprint 4, which is optional.
- **Baseline:** commit `aaf5d15` (clean working tree).

## Architecture

```mermaid
flowchart LR
  Landing["page.tsx hero form"] -->|"router.push /results?business="| ResultsPage["results/page.tsx ChatShell"]
  ResultsPage -->|"useChat sendMessage"| ChatApi["api/chat/route.ts streamText"]
  ChatApi -->|"tool: think"| ThinkingBlock
  ChatApi -->|"text delta"| AssistantText
  ChatApi -->|"tool: presentRecommendations"| CardGroup["RecommendationCardGroup"]
  CardGroup -->|"card action = new user message"| ResultsPage
  ChatApi --> OpenAI["OpenAI gpt-6-luna"]
```

- **Server.** A new route, [brighterbiz-ai/src/app/api/chat/route.ts](brighterbiz-ai/src/app/api/chat/route.ts), uses the AI SDK's `streamText` with the `@ai-sdk/openai` provider and returns `toUIMessageStreamResponse()`. It defines two tools with Zod schemas:
  - `think({ steps: string[] })`
  - `presentRecommendations({ intro?: string, recommendations: Recommendation[] })`
- **Client.** `useChat` from `@ai-sdk/react` streams the reply. The UI renders each message part by type: text, `tool-think` and `tool-presentRecommendations`.
- **Prompt.** The current system and user prompt rules move out of [brighterbiz-ai/src/app/api/recommendations/route.ts](brighterbiz-ai/src/app/api/recommendations/route.ts) into `src/lib/prompts.ts`. That includes the voice agent and chatbot rule for phone-based businesses, the category list, cost ranges, and the structured-form context. The model is told to call `think`, write a short intro, then call `presentRecommendations` with exactly 4 items.
- **Shared types and helpers.** The `Recommendation` type, a Zod schema, `getCategoryClass`, `getDifficultyConfig`, `getRecommendationIcon` and `sortRecommendationsByDifficulty` move from the results page into `src/lib/recommendations.ts`.

## New files

- `src/app/api/chat/route.ts`
- `src/lib/recommendations.ts` (types, schema and UI helpers)
- `src/lib/prompts.ts`
- `src/components/chat/ChatShell.tsx` (message list, auto-scroll, composer)
- `src/components/chat/UserMessage.tsx`
- `src/components/chat/AssistantMessage.tsx`
- `src/components/chat/ThinkingBlock.tsx`
- `src/components/chat/RecommendationCard.tsx`
- `src/components/chat/RecommendationCardGroup.tsx`
- `src/components/chat/SuggestionChips.tsx` (Sprint 2)
- `src/components/chat/ConsultationCard.tsx` (Sprint 2)

---

## Sprint 1: Streaming chat with cards (first response only)

The goal is to replace the grid with a working chat view. There's no composer input yet.

- Install `ai`, `@ai-sdk/react` and `@ai-sdk/openai`. Keep `openai` until Sprint 3 cleanup.
- Build `/api/chat`:
  - Validate input and check `OPENAI_API_KEY`, the same way the current route does.
  - Call `streamText` with the `think` and `presentRecommendations` tools.
  - Map errors to the same messages as today: invalid key, quota exceeded, generic failure.
- Extract the shared helpers and prompts into `src/lib/recommendations.ts` and `src/lib/prompts.ts`.
- Rewrite `results/page.tsx` around `ChatShell`:
  - Read `business`, `structured` and `formData` from the URL, as today.
  - Send them as the first message automatically when the page mounts, with a guard so React Strict Mode doesn't send it twice.
  - Keep the header with the logo, `ThemeToggle` and "New search," plus `Footer`, `FloatingConnectButton` and `ConsultationModal`.
  - Feed `ConsultationModal` the recommendations from the most recent `presentRecommendations` tool output.
- `ThinkingBlock`:
  - Shows "Thinking..." with a gentle pulse while it streams.
  - Shows the steps as they arrive.
  - When finished, collapses to "Thought for Ns" and can be expanded again.
- `RecommendationCard`:
  - Shows the same data as today's card in a more compact layout.
  - Two-column grid in the message on `lg`, a single column on mobile.
  - Shows a skeleton while the tool input is still streaming.
- Error and empty states become an assistant message with a "Try again" button. Retry uses `regenerate()` from `useChat`.
- Accessibility and motion:
  - `aria-live="polite"` on the streaming message.
  - Respect `useReducedMotion` (no stagger or typing effect).
  - Use the `surface-card` tokens.
- **Done when:** submitting on the landing page shows the user message, then the thinking steps, the intro and 4 cards streaming in; the consultation modal still receives the recommendations; light and dark mode both look right; and `npm run build` and `npm run lint` pass.

## Sprint 2: Polish and guided interaction

The goal is a ChatGPT-app feel, without free typing yet.

- **Landing-to-chat transition:**
  - Shared `layoutId` on the hero form card and the chat composer or user bubble.
  - The landing page fades out and the chat slides up instead of a hard page change.
  - Fall back to a plain crossfade when reduced motion is on.
- **Card actions:**
  - "Tell me more" and "How do I set this up?" each send a templated user message, which the assistant answers in text.
  - "Not a fit, swap it" sends a message the assistant answers with a `presentRecommendations` call containing one replacement card.
- **`SuggestionChips`** under the latest assistant message, for example "Which should I start with?" and "What would this cost in total?" Clicking a chip sends it as a message.
- **`ConsultationCard`** appears in the chat after the first set of cards and opens `ConsultationModal`. Remove the full-width `ConnectWithMeSection` from the results page. `FloatingConnectButton` stays.
- **Markdown in assistant replies:** use a lightweight renderer (`react-markdown`, or a minimal in-house one) for bold text and lists in follow-up answers.
- **Done when:** every card action and chip produces a sensible streamed reply, and the transition feels like one continuous motion on desktop and mobile.

## Sprint 3: Free-form follow-up conversation

The goal is open chat with guardrails.

- Enable the composer input, with Enter to send, Shift+Enter for a new line, and a stop button while streaming (`stop()`).
- Guardrails:
  - A system prompt that keeps the assistant on topic: AI tools for this business, otherwise a polite redirect.
  - A maximum of about 10 user turns per session, enforced on both client and server.
  - A cap on how much conversation history is sent to the model.
- Optional tool `estimateCosts({ recommendationIds })`, which returns a summary card totaling monthly cost and setup time.
- Analytics: if PostHog is wired up, add events for `chat_started`, `card_action_clicked`, `followup_sent` and `consultation_opened_from_chat`. Otherwise leave this as a follow-up task.
- **Cleanup:**
  - Delete [brighterbiz-ai/src/app/api/recommendations/route.ts](brighterbiz-ai/src/app/api/recommendations/route.ts).
  - Remove the `openai` dependency if nothing else uses it.
  - Remove the now-unused skeleton and grid code.
  - Update [design.md](design.md) with the chat patterns.
- **Done when:** a user can ask 3-5 follow-ups naturally, off-topic questions get redirected, and the turn limit shows a friendly message that points to the consultation.

## Sprint 4 (optional): Persistence and sharing

- Save conversations to Supabase (`conversations` and `messages` tables) using AI SDK message persistence.
- Shareable URLs at `/results/[id]`, with a read-only view for people who receive the link.
- An optional A/B test of the chat view against the classic grid behind a PostHog feature flag, measuring consultation requests.

## Risks and mitigations

- **Tool-calling reliability with `gpt-6-luna` and `reasoning_effort: "none"`:** validate with the Zod schema, and if `presentRecommendations` is never called, retry once with a stricter instruction.
- **Streaming tool input renders partial cards:** render a card only when its required fields exist; otherwise show the skeleton.
- **Cost growth from follow-ups:** the turn cap, the history cap, and `max_completion_tokens` on each request.