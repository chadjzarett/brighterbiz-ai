'use client';

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Button } from '@/components/ui/button';
import FloatingConnectButton from '@/components/FloatingConnectButton';
import ConsultationModal from '@/components/ConsultationModal';
import { ThemeToggle } from '@/components/ThemeToggle';
import Footer from '@/components/Footer';
import { ChatShell } from '@/components/chat/ChatShell';
import { ChatActionsProvider } from '@/components/chat/ChatActionsContext';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { countUserTurns, MAX_USER_TURNS } from '@/lib/chat-limits';
import type { ChatUIMessage } from '@/lib/chat-tools';
import { getCurrentPlan } from '@/lib/chat-plan';
import type { BusinessFormData } from '@/lib/recommendations';
import { ArrowLeft, Lightbulb, ChevronUp } from 'lucide-react';

const easeOut = [0.23, 1, 0.32, 1] as const;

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
  const reduceMotion = useReducedMotion();
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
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

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      openConsultation: () => setShowConsultationModal(true),
      canSend,
      replacedTitles,
    }),
    [sendMessage, canSend, replacedTitles]
  );
  const userCaption = formData
    ? `${formData.businessName} · ${formData.businessType} · detailed profile`
    : undefined;

  return (
    <div className="min-h-[100dvh] bg-secondary">
      <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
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

      <main className="max-w-3xl mx-auto px-4 pt-28 md:pt-32 pb-6">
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
          <ChatComposer
            isBusy={isBusy}
            isReady={recommendations.length > 0}
            turnsLeft={turnsLeft}
            onStop={stop}
          />
        </ChatActionsProvider>
      </main>

      <Footer />

      <FloatingConnectButton onConnectClick={() => setShowConsultationModal(true)} />

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: easeOut }}
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
            }
            className="fixed bottom-28 right-4 lg:bottom-6 lg:right-6 w-11 h-11 sm:w-12 sm:h-12 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-full shadow-md z-40 flex items-center justify-center border border-primary cursor-pointer active:scale-[0.97] transition-transform duration-160"
            aria-label="Scroll to top"
          >
            <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <ConsultationModal
        isOpen={showConsultationModal}
        onClose={() => setShowConsultationModal(false)}
        businessDescription={businessDescription}
        recommendations={recommendations}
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
