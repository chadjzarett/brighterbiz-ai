# Agent instructions

## Keep the agent experience synchronized

Whenever `AGENT_EXPERIENCE.md` is changed, review and update
`brighterbiz-ai/src/lib/prompts.ts` in the same change so the runtime chat
instructions remain aligned with the product guide.

If the guide changes structured recommendation requirements, workflow limits,
state transitions, or evaluation expectations, also update the corresponding
tool schemas, application logic, and evaluations. Do not copy the full guide
into the runtime prompt; keep the prompt concise and implement deterministic
rules in code.
