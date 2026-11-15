'use client';

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import FloatingConnectButton from '@/components/FloatingConnectButton';
import ConsultationModal from '@/components/ConsultationModal';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ChatShell } from '@/components/chat/ChatShell';
import { ChatActionsProvider } from '@/components/chat/ChatActionsContext';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { countUserTurns, MAX_USER_TURNS } from '@/lib/chat-limits';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { getCurrentPlan } from '@/lib/chat-plan';
import type { BusinessFormData } from '@/lib/recommendations';
import { Lightbulb } from 'lucide-react';

function parseFormData(raw: string | null): BusinessFormData | undefined {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [consultationTitle, setConsultationTitle] = useState<string>();
  const [startedAt, setStartedAt] = useState<number>();
  const hasSentInitialMessage = useRef(false);

  const businessDescription = searchParams.get('business') ?? '';
  const formDataParam = searchParams.get('structured') === 'true' ? searchParams.get('formData') : null;
  const formData = useMemo(() => parseFormData(formDataParam), [formDataParam]);

  const transport = useMemo(
    () => new DefaultChatTransport<ChatUIMessage>({ api: '/api/chat', body: { formData } }),
    [formData]
  );

  const { messages, sendMessage, regenerate, stop, status, error, clearError } = useChat<ChatUIMessage>({
    transport,
  });

  const startInitialRequest = useCallback(
    (description: string) => {
      setStartedAt(Date.now());
      sendMessage({ text: description });
    },
    [sendMessage]
  );

  useEffect(() => {
    if (!businessDescription) {
      router.push('/?needBusiness=1');
      return;
    }
    if (hasSentInitialMessage.current) return;
    // Deferred so React Strict Mode's mount/unmount cycle cancels the timer instead of
    // letting useChat's unmount cleanup abort an in-flight request.
    const timer = setTimeout(() => {
      hasSentInitialMessage.current = true;
      startInitialRequest(businessDescription);
    }, 0);
    return () => clearTimeout(timer);
  }, [businessDescription, router, startInitialRequest]);

  const handleRetry = () => {
    clearError();
    setStartedAt(Date.now());
    if (messages.length > 0) {
      regenerate();
    } else {
      sendMessage({ text: businessDescription });
    }
  };

  const { recommendations, replacedTitles, planToolCallId, operatingTool } = useMemo(
    () => getCurrentPlan(messages),
    [messages]
  );
  const consultRecommendations = operatingTool?.title
    ? [
        ...recommendations,
        {
          id: recommendations.length + 1,
          title: operatingTool.title,
          description: operatingTool.fitsBecause,
          category: 'Built for how you work',
        },
      ]
    : recommendations;
  const askedForDetails = messages.some((message) =>
    message.parts.some(
      (part) => part.type === 'tool-askForDetails' && part.state === 'output-available'
    )
  );
  const isBusy = status === 'submitted' || status === 'streaming';
  const turnsLeft = MAX_USER_TURNS - countUserTurns(messages);
  const canSend = !isBusy && turnsLeft > 0;
  const chatActions = useMemo(
    () => ({
      sendAction: (text: string) => {
        if (!canSend) return;
        setStartedAt(Date.now());
        sendMessage({ text });
      },
      openConsultation: (title?: string) => {
        setConsultationTitle(title);
        setShowConsultationModal(true);
      },
      canSend,
      replacedTitles,
      plan: recommendations,
      planToolCallId,
    }),
    [sendMessage, canSend, replacedTitles, recommendations, planToolCallId]
  );
  const userCaption = formData
    ? `${formData.businessName} · ${formData.businessType} · detailed profile`
    : undefined;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-secondary">
      <header className="z-50 shrink-0 border-b border-zinc-200/80 bg-paper dark:border-zinc-800">
        <div className="relative flex h-[72px] w-full items-center px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="relative z-10 flex cursor-pointer items-center gap-2.5 active:scale-[0.98] transition-transform duration-160"
            aria-label="BrighterBiz.ai — home"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary bg-zinc-950 dark:bg-zinc-100">
              <Lightbulb className="size-[18px] text-white dark:text-black" />
            </span>
            <span className="text-[1.15rem] font-semibold tracking-tight text-primary">
              BrighterBiz.ai
            </span>
          </button>

          <div className="relative z-10 ml-auto flex items-center gap-4">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => router.push('/')}
              className="inline-flex h-9 cursor-pointer items-center rounded-full bg-zinc-950 px-4 text-[14px] font-medium tracking-[-0.01em] text-white transition-colors duration-160 hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              New Search
            </button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 w-full flex-1 flex-col">
        <h1 className="sr-only">Your AI-native plan</h1>
        <ChatActionsProvider value={chatActions}>
          <ChatShell
            messages={messages}
            status={status}
            error={error}
            startedAt={startedAt}
            userCaption={userCaption}
            onRetry={handleRetry}
          />
          <div className="mx-auto w-full max-w-[52rem] px-6 sm:px-8">
            <ChatComposer
              isBusy={isBusy}
              isReady={recommendations.length > 0 || askedForDetails}
              turnsLeft={turnsLeft}
              onStop={stop}
            />
          </div>
        </ChatActionsProvider>
      </main>

      <FloatingConnectButton
        onConnectClick={() => {
          setConsultationTitle(undefined);
          setShowConsultationModal(true);
        }}
      />

      <ConsultationModal
        isOpen={showConsultationModal}
        onClose={() => {
          setShowConsultationModal(false);
          setConsultationTitle(undefined);
        }}
        businessDescription={businessDescription}
        recommendations={consultRecommendations}
        preselectedTitle={consultationTitle}
      />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-secondary" />}>
      <ResultsContent />
    </Suspense>
  );
}
