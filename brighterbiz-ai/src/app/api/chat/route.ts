import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  hasToolCall,
  isStepCount,
  streamText,
  toUIMessageStream,
} from 'ai';
import { openai } from '@ai-sdk/openai';
import { chatTools, type ChatUIMessage } from '@/lib/chat-tools';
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

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: 'OpenAI API key is not configured. Please check your environment variables.' },
      { status: 500 }
    );
  }

  const result = streamText({
    model: openai('gpt-6-luna'),
    reasoning: 'none',
    instructions: buildChatInstructions(formData),
    messages: await convertToModelMessages(messages),
    tools: chatTools,
    stopWhen: [hasToolCall('presentRecommendations'), isStepCount(4)],
    maxOutputTokens: 2500,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream<typeof chatTools, ChatUIMessage>({
      stream: result.stream,
      originalMessages: messages,
      onError: (error) => {
        console.error('Chat stream error:', error);
        return toUserFacingError(error);
      },
    }),
  });
}
