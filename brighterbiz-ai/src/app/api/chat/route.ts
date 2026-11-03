import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  hasToolCall,
  isStepCount,
  streamText,
  toUIMessageStream,
} from 'ai';
import { openai } from '@ai-sdk/openai';
import { createChatTools, type ChatTools, type ChatUIMessage } from '@/lib/chat-tools';
import {
  countUserTurns,
  getMessageText,
  MAX_MESSAGE_CHARS,
  MAX_USER_TURNS,
  TURN_LIMIT_MESSAGE,
  trimHistory,
} from '@/lib/chat-limits';
import { buildChatInstructions } from '@/lib/prompts';
import type { BusinessFormData } from '@/lib/recommendations';

export const maxDuration = 60;

function toUserFacingError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (/api key/i.test(message)) return 'Invalid OpenAI API key. Please check your configuration.';
  if (/quota|rate limit/i.test(message)) return 'OpenAI API quota exceeded. Please try again shortly.';
  return 'We could not generate recommendations. Please try again.';
}

export async function POST(request: Request) {
  const { messages, formData }: { messages?: ChatUIMessage[]; formData?: BusinessFormData } =
    await request.json();

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: 'Business description is required' }, { status: 400 });
  }

  if (countUserTurns(messages) > MAX_USER_TURNS) {
    return Response.json({ error: TURN_LIMIT_MESSAGE }, { status: 429 });
  }

  const latestUserMessage = messages.findLast((message) => message.role === 'user');
  if (latestUserMessage && getMessageText(latestUserMessage).length > MAX_MESSAGE_CHARS) {
    return Response.json(
      { error: `Please keep messages under ${MAX_MESSAGE_CHARS} characters.` },
      { status: 413 }
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: 'OpenAI API key is not configured. Please check your environment variables.' },
      { status: 500 }
    );
  }

  const tools = createChatTools();
  const result = streamText({
    model: openai('gpt-6-luna'),
    reasoning: 'none',
    instructions: buildChatInstructions(formData),
    messages: await convertToModelMessages(trimHistory(messages)),
    tools,
    stopWhen: [
      hasToolCall('askForDetails'),
      hasToolCall('presentRecommendations'),
      isStepCount(6),
    ],
    maxOutputTokens: 8000,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream<ChatTools, ChatUIMessage>({
      stream: result.stream,
      originalMessages: messages,
      onError: (error) => {
        console.error('Chat stream error:', error);
        return toUserFacingError(error);
      },
    }),
  });
}
