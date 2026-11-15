import type { ChatTransport, UIMessage, UIMessageChunk } from "ai"

/**
 * Scripted chat helpers for demos, docs and tests.
 *
 * `createChat()` describes a conversation once. From that single description you
 * get both a finished transcript (`chat.get()`) to seed `useChat`, and a
 * transport (`chat.transport()`) that replays each assistant turn as a real
 * AI SDK UI message stream (reasoning, text, and source URLs), no network or model needed.
 */

type StreamOptions = {
  /** Delay between streamed words, in ms. Overrides the transport default. */
  delayMs?: number
}

type Step =
  | { kind: "reasoning"; text: string; delayMs?: number }
  | { kind: "text"; text: string; delayMs?: number }
  | { kind: "source-url"; url: string; title?: string }
  | { kind: "sleep"; ms: number }

type Turn =
  | { role: "user"; id: string; text: string }
  | { role: "assistant"; id: string; steps: Step[] }

export type ScriptWriter = {
  /** Stream a reasoning part. */
  reasoning: (text: string, options?: StreamOptions) => void
  /** Stream a text part. */
  text: (text: string, options?: StreamOptions) => void
  /** Attach a cited URL. Shown once the text for that turn has streamed. */
  sourceUrl: (source: { url: string; title?: string }) => void
  /** Pause the stream (e.g. between reasoning and the answer). */
  sleep: (ms: number) => void
}

export type ScriptedChat = {
  user: (text: string) => ScriptedChat
  assistant: (script: (context: { writer: ScriptWriter }) => void) => ScriptedChat
  /** The first `count` messages (all of them when omitted), fully resolved. */
  get: (count?: number) => UIMessage[]
  /** A transport that streams the scripted assistant reply for each user turn. */
  transport: (options?: { delayMs?: number }) => ChatTransport<UIMessage>
}

const DEFAULT_DELAY_MS = 20

function wait(ms: number, signal?: AbortSignal) {
  if (ms <= 0) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const timer = setTimeout(done, ms)
    function done() {
      clearTimeout(timer)
      signal?.removeEventListener("abort", done)
      resolve()
    }
    signal?.addEventListener("abort", done, { once: true })
  })
}

/** Split into word-sized pieces that keep their trailing whitespace. */
function tokenize(text: string) {
  return text.match(/\S+\s*|\s+/g) ?? []
}

function toMessage(turn: Turn): UIMessage {
  if (turn.role === "user") {
    return {
      id: turn.id,
      role: "user",
      parts: [{ type: "text", text: turn.text }],
    }
  }

  const parts: UIMessage["parts"] = []
  for (const step of turn.steps) {
    if (step.kind === "reasoning") {
      parts.push({ type: "reasoning", text: step.text, state: "done" })
    } else if (step.kind === "text") {
      parts.push({ type: "text", text: step.text, state: "done" })
    } else if (step.kind === "source-url") {
      parts.push({
        type: "source-url",
        sourceId: `source-${parts.length}`,
        url: step.url,
        title: step.title,
      })
    }
  }
  return { id: turn.id, role: "assistant", parts }
}

export function createChat(): ScriptedChat {
  const turns: Turn[] = []

  const chat: ScriptedChat = {
    user(text) {
      turns.push({ role: "user", id: `user-${turns.length + 1}`, text })
      return chat
    },

    assistant(script) {
      const steps: Step[] = []
      script({
        writer: {
          reasoning: (text, options) =>
            steps.push({ kind: "reasoning", text, delayMs: options?.delayMs }),
          text: (text, options) =>
            steps.push({ kind: "text", text, delayMs: options?.delayMs }),
          sourceUrl: (source) =>
            steps.push({ kind: "source-url", url: source.url, title: source.title }),
          sleep: (ms) => steps.push({ kind: "sleep", ms }),
        },
      })
      turns.push({ role: "assistant", id: `assistant-${turns.length + 1}`, steps })
      return chat
    },

    get(count) {
      return turns.slice(0, count).map(toMessage)
    },

    transport({ delayMs = DEFAULT_DELAY_MS } = {}) {
      return {
        async sendMessages({ messages, abortSignal }) {
          // Reply to the latest user message with the matching scripted turn.
          const userIndex = messages.filter((m) => m.role === "user").length - 1
          const userTurns = turns.filter((turn) => turn.role === "user")
          const reply = turns.find(
            (turn, index) =>
              turn.role === "assistant" &&
              turns[index - 1] === userTurns[userIndex]
          )

          return new ReadableStream<UIMessageChunk>({
            async start(controller) {
              const aborted = () => abortSignal?.aborted ?? false
              let partId = 0

              try {
                if (reply?.role === "assistant") {
                  controller.enqueue({ type: "start", messageId: reply.id })
                  controller.enqueue({ type: "start-step" })

                  for (const step of reply.steps) {
                    if (aborted()) break

                    if (step.kind === "sleep") {
                      await wait(step.ms, abortSignal)
                      continue
                    }

                    if (step.kind === "source-url") {
                      controller.enqueue({
                        type: "source-url",
                        sourceId: `source-${partId++}`,
                        url: step.url,
                        title: step.title,
                      })
                      continue
                    }

                    const id = `${step.kind}-${partId++}`
                    const stepDelay = step.delayMs ?? delayMs
                    const start = step.kind === "reasoning" ? "reasoning-start" : "text-start"
                    const delta = step.kind === "reasoning" ? "reasoning-delta" : "text-delta"
                    const end = step.kind === "reasoning" ? "reasoning-end" : "text-end"

                    controller.enqueue({ type: start, id } as UIMessageChunk)
                    for (const token of tokenize(step.text)) {
                      if (aborted()) break
                      controller.enqueue({ type: delta, id, delta: token } as UIMessageChunk)
                      await wait(stepDelay, abortSignal)
                    }
                    controller.enqueue({ type: end, id } as UIMessageChunk)
                  }

                  controller.enqueue({ type: "finish-step" })
                  controller.enqueue({ type: "finish" })
                }
                controller.close()
              } catch (error) {
                controller.error(error)
              }
            },
          })
        },

        // Scripted streams are never resumable.
        async reconnectToStream() {
          return null
        },
      }
    },
  }

  return chat
}

/** The concatenated text parts of a message (reasoning excluded). */
export function getMessageText(message: Pick<UIMessage, "parts">) {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
    .trim()
}
