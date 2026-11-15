---
name: Consultative chat pivot
overview: "Turn the chat from a four-tool list into a short consult: ask once when the first message is too thin, look up the public business, show what’s missing, then recommend four opportunities with hours and savings estimates, and close on the existing request form. The homepage copy changes in the same effort so it matches."
todos:
  - id: s1-schema-prompt
    content: "Sprint 1: New card schema (hoursSaved, impact), askForDetails tool, prompt rules, stop the turn on the follow-up question"
    status: completed
  - id: s1-ui
    content: "Sprint 1: Render the follow-up question; strip tools, cost, difficulty, and setup time from recommendation cards; update the consult modal type"
    status: completed
  - id: s2-research
    content: "Sprint 2: researchBusiness via OpenAI web search and presentFindings, grounded in sources, with an empty-search path"
    status: completed
  - id: s3-consult
    content: "Sprint 3: Talk this through opens the form with that card selected; new chips; request-a-call copy"
    status: completed
  - id: s4-homepage
    content: "Sprint 4: Rewrite hero, How it works mocks, FAQ, and bottom CTA so they match the consultative flow"
    status: completed
isProject: false
---

# Consultative chat and homepage

## Decisions already made

- The landing box stays one free-text field.
- If the first message lacks a business name plus a place, and has no website, the chat asks once for name, city, and website. Cards wait until they answer. If they already gave a name and a place, or a website, skip the question. If they have no site or skip the city, continue with what they gave.
- Research covers website, Google listing, reviews, and public social profiles. Use the existing `OPENAI_API_KEY`. No new search vendor.
- Recommendations stay open. The chat names opportunities. Delivery is decided on the call.
- Cards: short write-up, estimated hours back per week, estimated savings or revenue. No tool names, no monthly tool cost, no setup-time line.
- Both numbers are labeled estimates. If search finds nothing, say so and still recommend from the description. Do not invent a website, reviews, or stats.
- The close stays the current request form in [brighterbiz-ai/src/components/ConsultationModal.tsx](brighterbiz-ai/src/components/ConsultationModal.tsx). Copy says request a call, not pick a time.
- “How do I set it up?” becomes “Talk this through,” which opens that form with the card preselected.
- Homepage hero, How it works, FAQ, and bottom CTA change with the chat.

## UX Changes

Review list. Each item is the current line, then the proposed line. Layout, motion, the single text box, and the form fields stay. Quoted lines are the copy to approve. Sprints 1–3 build the chat. Sprint 4 builds the landing page, including the stills that copy the chat.

### Chat: first reply when the message is thin

Now: thinking block, one-line intro, four cards, even for "I own a pizza shop."

Proposed: one question and an open composer. No thinking block, no findings, no cards, no consult card.

- Proposed question: "What's the business name and city, and do you have a website?"

### Chat: first reply when there is enough to look up

A name plus a place, or a website, skips the question. Same after they answer it. The reply stacks in this order:

1. Thinking block, same control as today. The steps talk about this business and what the lookup found.
2. New status while search runs: "Looking up the business."
3. New findings note above the cards. One sentence, then what is already in place, then what is missing. Source names under it: site, Google listing, reviews, social. If nothing turns up: "We couldn't find a public website, listing, or social profile, so this is based on what you told us."
4. One-line intro, then four cards.
5. Consult card under that first set of cards, same place as today.

### Recommendation card

File: [brighterbiz-ai/src/components/chat/RecommendationCard.tsx](brighterbiz-ai/src/components/chat/RecommendationCard.tsx)

Now: icon, title, category, description, tool chips, difficulty (Easy / Medium / Advanced), setup time, monthly cost, then Tell me more / How do I set it up? / Swap.

Proposed: icon, title, category, and a short write-up about the gap. Two estimate lines. Actions are Tell me more, Talk this through, Swap.

- Remove: tool chips, difficulty, setup time, monthly cost, "How do I set it up?"
- Hours line, example: "About 4–6 hours a week"
- Impact line, example: "Roughly $200–400 a month in recovered bookings"
- Both lines stay estimates. They are not quotes.
- Talk this through opens the request form with that card selected.
- Tell me more stays in the chat and explains the gap and the estimate. It does not walk through software setup.

### Suggestion chips

File: [brighterbiz-ai/src/components/chat/SuggestionChips.tsx](brighterbiz-ai/src/components/chat/SuggestionChips.tsx)

- Now: "Which one should I start with?" / "What would all of these cost per month?" / "What can I set up this week?"
- Proposed: "Which should we start with?" / "What are we missing?"

### Composer and session limit

- Placeholder stays: "Ask a follow-up about your plan…"
- Now, turn-limit text: "You've reached the limit for this session. Book a free consult to keep going with an expert, or start a new search."
- Proposed: "You've reached the limit for this session. Request a free consult to keep going, or start a new search."
- Button now: "Book a free consult." Proposed: "Request a free consult."

### Consult card, floating button, and request form

Consult card in [brighterbiz-ai/src/components/chat/ConsultationCard.tsx](brighterbiz-ai/src/components/chat/ConsultationCard.tsx):

- Title stays: "Want help putting this plan in place?"
- Now: "Free 30-minute consult with an implementation expert. No commitment."
- Proposed: "Free consult. We'll follow up to find a time. No commitment."
- Button now: "Book a free consult." Proposed: "Request a free consult."

Floating button in [brighterbiz-ai/src/components/FloatingConnectButton.tsx](brighterbiz-ai/src/components/FloatingConnectButton.tsx):

- Title stays: "Need implementation help?"
- Now: "Free 30-minute consult with an AI implementation expert." / "Schedule Consultation"
- Proposed: "Free consult. We'll follow up to find a time." / "Request a consult"

Request form in [brighterbiz-ai/src/components/ConsultationModal.tsx](brighterbiz-ai/src/components/ConsultationModal.tsx). Fields stay.

- Title now: "Schedule Your Free Consultation." Proposed: "Request a free consult"
- Description now: "Get personalized help implementing AI in your business." Proposed: "Tell us how to reach you. We'll follow up about the gaps and what to set up first."
- Success bullet now: "Specific tool recommendations based on your budget and timeline." Proposed: "A walkthrough of the gaps and which idea to start with."
- The other two success bullets stay: a custom plan for the selected ideas, and next steps for the highest-impact ones.

### Landing page

Hero in [brighterbiz-ai/src/app/page.tsx](brighterbiz-ai/src/app/page.tsx):

- Headline now: "Find the AI tools that fit your business."
- Headline proposed: "See what your business is missing"
- Subcopy now: "Describe what you do. You get four specific tools, with cost, setup time, and what to try first. No account."
- Subcopy proposed: "Describe what you do. If we need a name, a city, or a website, we'll ask once. Then you see the gaps, and four ideas with the hours and money they could return."
- Keep: "No signup," "No credit card," "Ready in a few seconds," and the one text box.

How it works intro:

- Now: "Describe the business. See the tools. Ask for detail, or book a free 30-minute call to implement."
- Proposed: "Describe the business. See what's missing. Request a free consult when you want help."

How it works steps in [brighterbiz-ai/src/components/HowItWorks.tsx](brighterbiz-ai/src/components/HowItWorks.tsx):

- Step 01 title stays: "Describe your business." The composer still stays.
- Step 02 now: "The chat analyzes and recommends" / "A short thinking note, then four tools written for that business — with cost, setup time, and difficulty."
- Step 02 proposed title: "See the gaps, then the ideas"
- Step 02 proposed description: "A short look at what's already public, then four ideas for that business, with hours back and a savings estimate."
- Mock cards now show Easy, "2 hrs," "$20–80/mo," and "$0–20/mo," plus "Two of the four tools in this sample plan."
- Mock cards proposed: hours and an impact estimate, for example "About 3 hrs a week" and "Roughly $200 a month in less waste." Caption: "Two of the four ideas in this sample."
- Step 03 now: "Get the details, then book the call" / "Ask for more on any tool. When you want it implemented, book a free 30-minute consult."
- Step 03 proposed title: "Request a call"
- Step 03 proposed description: "Ask about any idea. When you want it set up, request a free consult."
- Still chips now: "How do I set it up?" / "What does it cost?" Proposed: "Tell me more" / "What are we missing?"
- Still button now: "Book a free consult." Proposed: "Request a free consult."

Examples. The three stories and their outcome headlines stay. Second lines stay as the opportunity (AI phone ordering, booking chatbot, recall reminders).

- Intro now: "A restaurant, a studio, and a dental practice. The change comes first. The tool is the second line."
- Intro proposed: "A restaurant, a studio, and a dental practice. The change comes first. The idea is the second line."

FAQ:

- "Can I ask follow-up questions?" Now mentions Tell me more, How do I set it up, Swap. Proposed: "Yes. Use Tell me more, Talk this through, Swap, the suggested questions, or type your own. About 10 questions per session, then the chat points you to a free consult or a new search."
- "What will the recommendations include?" Now: "A use case, named tools, difficulty, a monthly cost range, and setup time. Written for that business." Proposed: "A short write-up of the gap, an estimate of hours back, and an estimate of savings or revenue. Written for that business."
- "Do I need technical skills?" Now: "No. Setup answers are numbered steps in plain English." Proposed: "No. The chat explains the gap. The consult is where you decide what to set up."
- "Can someone help me implement this?" Now: "Yes. A free consult covers the tools, budget, and what to set up first." Proposed: "Yes. A free consult walks through the gaps and what to do first."

Bottom CTA:

- Now: "Describe the business. Ask about cost, setup, or what to try first."
- Proposed: "Describe the business. See the gaps, then request a call if you want help."
- Button stays: "See my plan"

### Unchanged on screen

Results header, theme toggle, and New Search. User bubbles and the landing-to-chat handoff. Thinking-block collapse. Card grid: two columns on large screens, one on mobile. Swap still marks the old card "Swapped out." Form fields and the submit. Examples layout. Footer. Home-page "Talk to us" link.

## Target flow

```mermaid
flowchart TD
  landing[Landing free text] --> chat[Chat first turn]
  chat --> enough{Name and place, or a website?}
  enough -->|No| ask[askForDetails once]
  ask --> reply[User reply]
  reply --> research[researchBusiness]
  enough -->|Yes| research
  research --> findings[Findings: have and missing]
  findings --> cards[Four recommendation cards]
  cards --> form[Existing consult request form]
```

## Sprint 1: Intake and new cards

Ship the new conversation shape without live search. Recommendations come from what the user typed. The prompt must not claim a lookup happened.

- Update [brighterbiz-ai/src/lib/recommendations.ts](brighterbiz-ai/src/lib/recommendations.ts). Remove `suggestedTools`, `estimatedCost`, and `timeToImplement` from `recommendationSchema`. Add `hoursSaved` and `impact`, both short labeled-estimate strings such as "About 4–6 hours a week" and "Roughly $200–400 a month in recovered bookings."
- Add an `askForDetails` tool in [brighterbiz-ai/src/lib/chat-tools.ts](brighterbiz-ai/src/lib/chat-tools.ts) with one `question` string.
- Rewrite the first-response rules in [brighterbiz-ai/src/lib/prompts.ts](brighterbiz-ai/src/lib/prompts.ts):
  - Thin first message: call `askForDetails` only. No cards, no extra text.
  - Enough detail, or the user has answered the follow-up: call `think`, then `presentRecommendations` with exactly 4 items. Write-up is the gap and why it matters for this business. No tool names, no monthly software cost.
  - Follow-ups stay text. Swap still returns one replacement card.
- In [brighterbiz-ai/src/app/api/chat/route.ts](brighterbiz-ai/src/app/api/chat/route.ts), stop the turn on `askForDetails` as well as `presentRecommendations`.
- Render `askForDetails` in [brighterbiz-ai/src/components/chat/AssistantMessage.tsx](brighterbiz-ai/src/components/chat/AssistantMessage.tsx) as a normal assistant question, with the composer ready.
- Update [brighterbiz-ai/src/components/chat/RecommendationCard.tsx](brighterbiz-ai/src/components/chat/RecommendationCard.tsx): drop tool chips, difficulty, setup time, and dollar-cost row. Show the write-up, `hoursSaved`, and `impact`.
- Loosen the recommendation type in [brighterbiz-ai/src/components/ConsultationModal.tsx](brighterbiz-ai/src/components/ConsultationModal.tsx) so the form still submits titles without the old cost fields.
- Done when: "I own a pizza shop" asks one question and shows no cards; "Joe's Pizza in Austin, joespizza.com" shows four cards with hours and impact and no tools or monthly cost.

## Sprint 2: Research and findings

- Add a `researchBusiness` tool whose `execute` calls OpenAI web search with the existing key. The model passes a query built from the business name, city, and website. The tool returns a short list of sources: title, url, and a snippet. Cap it at one search per turn.
- If `gpt-6-luna` cannot run hosted web search, make the tool call the Responses API web search on a model that can, then return the same source list to the main chat. Do not add another vendor.
- Add `presentFindings` with `summary`, `has` (what is already in place), `missing` (the gaps), and `lookedUp` (whether anything public was found).
- Render it in `AssistantMessage` above the cards: a compact findings note, plus the source names. While the tool is running, show "Looking up the business."
- Prompt order once there is enough to look up: `think`, `researchBusiness`, `presentFindings`, `presentRecommendations`. Findings may only use the tool result. Empty results must say the public presence could not be found.
- Raise `stopWhen` step count and `maxOutputTokens` in the chat route so research plus findings plus four cards fit. `maxDuration` is already 60.
- Done when: a named local business produces a findings note grounded in sources, then four cards. A business that cannot be found gets an honest empty-search note and cards from the description only.

## Sprint 3: Consult close inside the chat

- Change [brighterbiz-ai/src/components/chat/ChatActionsContext.tsx](brighterbiz-ai/src/components/chat/ChatActionsContext.tsx) so `openConsultation` accepts an optional recommendation title.
- In [brighterbiz-ai/src/app/results/page.tsx](brighterbiz-ai/src/app/results/page.tsx), pass that title into `ConsultationModal` and preselect it. Other recommendations stay selectable.
- In `RecommendationCard`, remove "How do I set it up?" and [brighterbiz-ai/src/lib/chat-plan.ts](brighterbiz-ai/src/lib/chat-plan.ts) `actionMessages.setup`. Add "Talk this through," which opens the form for that card. Keep Tell me more and Swap.
- Replace chips in [brighterbiz-ai/src/components/chat/SuggestionChips.tsx](brighterbiz-ai/src/components/chat/SuggestionChips.tsx). Drop the monthly-cost chip. Use "Which should we start with?" and "What are we missing?"
- Update [brighterbiz-ai/src/components/chat/ConsultationCard.tsx](brighterbiz-ai/src/components/chat/ConsultationCard.tsx) and the composer consult link: "Request a call" / "Request a free consult." The button still opens the existing form.
- Prompt rule for Tell me more: explain the gap and the estimate. Do not answer with a DIY tool setup guide.
- Done when: "Talk this through" opens the form with that recommendation selected, the chips no longer ask for a tool budget, and submitting the form still stores a consultation request.

## Sprint 4: Homepage matches the new promise

- [brighterbiz-ai/src/app/page.tsx](brighterbiz-ai/src/app/page.tsx) hero: stop "four specific tools, with cost, setup time." Promise a look at the business, what’s missing, and a request for a call. Keep "No signup" and the single text box.
- [brighterbiz-ai/src/components/HowItWorks.tsx](brighterbiz-ai/src/components/HowItWorks.tsx): three steps become describe, answer a follow-up if needed and see the gaps, request a call. Rebuild `MiniCard` so the mock shows hours and impact, not Easy / setup time / "$20–100/mo". Rebuild `ConsultStill` so the chips are not "How do I set it up?" and "What does it cost?"
- FAQ in `page.tsx`: follow-ups, what a recommendation includes, technical skills, and the consult answer. Remove named tools, monthly cost, and numbered DIY setup.
- Bottom CTA: drop "Ask about cost, setup, or what to try first."
- Examples stay outcome stories. Change only lines that promise tools or software cost.
- Done when: a reader of the homepage never sees tool lists, monthly software cost, or a DIY setup promise, and the hero still submits one sentence into `/results`.

## Risks

- Hosted web search may not run on `gpt-6-luna`. The Sprint 2 fallback is a separate Responses search call, same API key.
- The model may skip the follow-up and jump to cards. The prompt forbids cards on a thin first turn, and Sprint 1 is verified with "I own a pizza shop" before search is added.
- Search adds latency. The looking-up state has to appear before the findings note, or the wait feels stuck.
- Estimates will be wrong if they read as quotes. Every hours and money line is prefixed as an estimate, in the schema description and on the card.
