'use client';

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Button } from '@/components/ui/button';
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
import { ArrowLeft, Lightbulb } from 'lucide-react';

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

  const { recommendations, replacedTitles } = useMemo(() => getCurrentPlan(messages), [messages]);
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
    }),
    [sendMessage, canSend, replacedTitles]
  );
  const userCaption = formData
    ? `${formData.businessName} · ${formData.businessType} · detailed profile`
    : undefined;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-secondary">
      <header className="z-50 shrink-0 px-4 pt-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-primary/90 backdrop-blur-lg border border-primary rounded-full surface-nav px-5 sm:px-6">
            <div className="flex justify-between items-center py-2">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="flex items-center gap-2.5 cursor-pointer active:scale-[0.97] transition-transform duration-160"
                aria-label="BrighterBiz.ai — home"
              >
                <div className="w-8 h-8 bg-zinc-950 dark:bg-zinc-100 rounded-full flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-white dark:text-zinc-950" />
                </div>
                <span className="text-base font-semibold text-primary tracking-[-0.01em]">
                  BrighterBiz.ai
                </span>
              </button>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button
                  onClick={() => router.push('/')}
                  variant="primary"
                  size="sm"
                  className="rounded-full"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  New Search
                </Button>
              </div>
            </div>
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
        recommendations={recommendations}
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
