'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IndeterminateProgressBar } from '@/components/ProgressTracker';
import ConnectWithMeSection from '@/components/ConnectWithMeSection';
import FloatingConnectButton from '@/components/FloatingConnectButton';
import ConsultationModal from '@/components/ConsultationModal';
import { ThemeToggle } from '@/components/ThemeToggle';
import Footer from '@/components/Footer';
import {
  ArrowLeft, Clock, DollarSign, BarChart3, Lightbulb, Mail, Megaphone,
  MessageCircle, Users, Settings, CalendarCheck, CheckCircle2, Share2,
  AlertTriangle, Circle, Hexagon, Star, RefreshCw, ChevronUp
} from 'lucide-react';

interface Recommendation {
  id: number;
  title: string;
  description: string;
  category: string;
  suggestedTools: string[];
  difficulty: string;
  estimatedCost: string;
  timeToImplement: string;
}

interface FormData {
  businessName: string;
  businessType: string;
  businessDescription: string;
  companySize: string;
  monthlyRevenue: string;
  yearsInBusiness: string;
  primaryGoals: string[];
  currentChallenges: string[];
  techComfort: string;
  budget: string;
  timeline: string;
  focusAreas: string[];
  additionalInfo?: string;
}

const easeOut = [0.23, 1, 0.32, 1] as const;

const categoryStyles: Record<string, string> = {
  marketing: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
  analytics: 'bg-sky-500/10 text-sky-800 dark:text-sky-300',
  operations: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
  automation: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  customer: 'bg-rose-500/10 text-rose-800 dark:text-rose-300',
  sales: 'bg-orange-500/10 text-orange-800 dark:text-orange-300',
  finance: 'bg-teal-500/10 text-teal-800 dark:text-teal-300',
};

function getCategoryClass(category: string) {
  const key = Object.keys(categoryStyles).find((k) =>
    category.toLowerCase().includes(k)
  );
  return key ? categoryStyles[key] : 'bg-tertiary text-secondary';
}

function ResultsSkeleton() {
  return (
    <div className="min-h-[100dvh] bg-secondary">
      <div className="max-w-5xl mx-auto px-4 pt-28 pb-16">
        <div className="mb-10 max-w-xl">
          <div className="h-3 w-24 skeleton-shimmer rounded mb-4" />
          <div className="h-10 w-full max-w-md skeleton-shimmer rounded-lg mb-3" />
          <div className="h-4 w-3/4 skeleton-shimmer rounded mb-8" />
          <IndeterminateProgressBar className="max-w-xs mb-3" />
          <p className="text-sm text-secondary" aria-live="polite">
            Building your recommendations…
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-primary bg-primary p-6 space-y-4"
            >
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl skeleton-shimmer" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 skeleton-shimmer rounded" />
                  <div className="h-3 w-1/3 skeleton-shimmer rounded" />
                </div>
              </div>
              <div className="h-3 w-full skeleton-shimmer rounded" />
              <div className="h-3 w-5/6 skeleton-shimmer rounded" />
              <div className="h-3 w-4/6 skeleton-shimmer rounded" />
              <div className="flex gap-2 pt-2">
                <div className="h-6 w-16 skeleton-shimmer rounded-full" />
                <div className="h-6 w-20 skeleton-shimmer rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultsContent() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [businessDescription, setBusinessDescription] = useState('');
  const [isStructuredData, setIsStructuredData] = useState(false);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [statusLine, setStatusLine] = useState('Reading your business…');

  const searchParams = useSearchParams();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const fetchRecommendations = useCallback(
    async (description: string, structured?: boolean, parsedForm?: FormData) => {
      try {
        setLoading(true);
        setError('');
        setStatusLine('Reading your business…');

        const statusTimers = [
          setTimeout(() => setStatusLine('Matching tools to your needs…'), 900),
          setTimeout(() => setStatusLine('Prioritizing by cost and effort…'), 2200),
        ];

        const requestBody = {
          businessDescription: description,
          ...(structured && { structured, formData: parsedForm }),
        };

        const response = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        statusTimers.forEach(clearTimeout);

        if (!response.ok) {
          throw new Error('Failed to fetch recommendations');
        }

        const data = await response.json();
        setRecommendations(data.recommendations || []);
        setStatusLine('Ready');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError('We could not generate recommendations. Check your connection and try again.');
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const description = searchParams.get('business');
    const structured = searchParams.get('structured') === 'true';
    const formDataStr = searchParams.get('formData');

    if (!description) {
      router.push('/?needBusiness=1');
      return;
    }

    setBusinessDescription(description);
    setIsStructuredData(structured);

    if (structured && formDataStr) {
      try {
        const parsedFormData = JSON.parse(formDataStr);
        setFormData(parsedFormData);
        fetchRecommendations(description, structured, parsedFormData);
      } catch {
        fetchRecommendations(description);
      }
    } else {
      fetchRecommendations(description);
    }
  }, [searchParams, router, fetchRecommendations]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const getDifficultyConfig = (difficulty: string) => {
    const configs = {
      Easy: {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-700 dark:text-emerald-400',
        Icon: CheckCircle2,
        label: 'Easy to implement',
      },
      Medium: {
        bg: 'bg-amber-500/10',
        text: 'text-amber-700 dark:text-amber-400',
        Icon: Hexagon,
        label: 'Moderate difficulty',
      },
      Advanced: {
        bg: 'bg-red-500/10',
        text: 'text-red-600 dark:text-red-400',
        Icon: Star,
        label: 'Advanced implementation',
      },
    };
    return (
      configs[difficulty as keyof typeof configs] || {
        bg: 'bg-tertiary',
        text: 'text-secondary',
        Icon: Circle,
        label: difficulty,
      }
    );
  };

  const sortRecommendationsByDifficulty = (recs: Recommendation[]) => {
    const difficultyOrder = { Easy: 1, Medium: 2, Advanced: 3, High: 3 };
    return [...recs].sort((a, b) => {
      const aOrder = difficultyOrder[a.difficulty as keyof typeof difficultyOrder] || 4;
      const bOrder = difficultyOrder[b.difficulty as keyof typeof difficultyOrder] || 4;
      return aOrder - bOrder;
    });
  };

  const getRecommendationIcon = (rec: Recommendation) => {
    const title = rec.title.toLowerCase();
    const category = rec.category.toLowerCase();
    if (title.match(/schedule|appointment|booking|reservation/)) return CalendarCheck;
    if (title.match(/reminder|follow/)) return Mail;
    if (title.match(/marketing|campaign|promotion/)) return Megaphone;
    if (title.match(/analytics|feedback|insight|report/)) return BarChart3;
    if (title.match(/review|sentiment/)) return MessageCircle;
    if (title.match(/customer|client|patient/)) return Users;
    if (title.match(/automation|tool|auto/)) return Settings;
    if (title.match(/social|post|instagram/)) return Share2;
    if (title.match(/payment|invoice|cost|price/)) return DollarSign;
    if (title.match(/complete|done|success/)) return CheckCircle2;
    if (category.match(/analytics/)) return BarChart3;
    if (category.match(/marketing/)) return Megaphone;
    if (category.match(/customer/)) return Users;
    if (category.match(/operations|automation/)) return Settings;
    return Lightbulb;
  };

  const handleRetry = () => {
    if (isStructuredData && formData) {
      fetchRecommendations(businessDescription, true, formData);
    } else {
      fetchRecommendations(businessDescription);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-secondary" aria-busy="true" aria-live="polite">
        <div className="max-w-5xl mx-auto px-4 pt-28 pb-16">
          <div className="mb-10 max-w-xl">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">
              Analyzing
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-hero tracking-[-0.03em] mb-2">
              Building your roadmap
            </h1>
            <p className="text-secondary text-sm sm:text-base mb-6">{statusLine}</p>
            <IndeterminateProgressBar className="max-w-xs" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-primary bg-primary p-6 space-y-4"
                style={
                  reduceMotion
                    ? undefined
                    : { animationDelay: `${i * 40}ms` }
                }
              >
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl skeleton-shimmer" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 skeleton-shimmer rounded" />
                    <div className="h-3 w-1/3 skeleton-shimmer rounded" />
                  </div>
                </div>
                <div className="h-3 w-full skeleton-shimmer rounded" />
                <div className="h-3 w-5/6 skeleton-shimmer rounded" />
                <div className="h-3 w-4/6 skeleton-shimmer rounded" />
                <div className="flex gap-2 pt-2">
                  <div className="h-6 w-16 skeleton-shimmer rounded-full" />
                  <div className="h-6 w-20 skeleton-shimmer rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[100dvh] bg-secondary flex items-center justify-center px-4">
        <div className="text-center max-w-md w-full">
          <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" aria-hidden="true" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-3 font-hero tracking-[-0.02em]">
            Something went wrong
          </h1>
          <p className="text-secondary mb-8 text-sm sm:text-base" role="alert">
            {error}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={handleRetry} variant="primary" className="rounded-xl">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try again
            </Button>
            <Button onClick={() => router.push('/')} variant="secondary" className="rounded-xl">
              <ArrowLeft className="w-4 h-4 mr-2" />
              New search
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const sorted = sortRecommendationsByDifficulty(recommendations);

  return (
    <div className="min-h-[100dvh] bg-secondary">
      <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-primary/90 backdrop-blur-lg border border-primary rounded-full shadow-md px-5 sm:px-6">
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

      <div className="max-w-5xl mx-auto px-4 pt-28 md:pt-32 pb-6">
        <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">
          Your Results
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3 leading-[1.08] tracking-[-0.035em] font-hero max-w-2xl">
          AI recommendations for your business
        </h1>
        <p className="text-base text-secondary max-w-xl leading-relaxed mb-8">
          Prioritized by ease of implementation — start at the top.
        </p>

        {/* Business context */}
        <div className="bg-primary p-5 sm:p-6 rounded-2xl border border-primary mb-10">
          {isStructuredData && formData ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-primary font-display tracking-[-0.01em] mb-2">
                  {formData.businessName}
                </h2>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 bg-accent/10 text-accent rounded-md font-medium">
                    {formData.businessType}
                  </span>
                  <span className="px-2.5 py-1 bg-tertiary text-secondary rounded-md font-medium">
                    {formData.companySize} employees
                  </span>
                  <span className="px-2.5 py-1 bg-tertiary text-secondary rounded-md font-medium">
                    {formData.monthlyRevenue}/month
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-primary">Primary goals</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {formData.primaryGoals.map((goal) => (
                      <span key={goal} className="px-2 py-0.5 bg-tertiary text-secondary rounded text-xs">
                        {goal}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-primary">Focus areas</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {formData.focusAreas.map((area) => (
                      <span key={area} className="px-2 py-0.5 bg-tertiary text-secondary rounded text-xs">
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-primary">Budget</span>
                  <span className="ml-2 text-secondary">{formData.budget}/month</span>
                </div>
                <div>
                  <span className="font-medium text-primary">Timeline</span>
                  <span className="ml-2 text-secondary">{formData.timeline}</span>
                </div>
              </div>
              <p className="text-secondary text-sm border-t border-primary pt-3">
                {formData.businessDescription}
              </p>
            </div>
          ) : (
            <p className="text-primary text-sm sm:text-base">
              <span className="text-secondary font-medium">You described: </span>
              <span className="font-semibold">{businessDescription}</span>
            </p>
          )}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 pb-12">
        {sorted.length === 0 ? (
          <div className="rounded-2xl border border-primary bg-primary p-10 text-center">
            <Lightbulb className="w-8 h-8 text-accent mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-primary mb-2 font-display">
              No recommendations yet
            </h2>
            <p className="text-secondary text-sm mb-6 max-w-md mx-auto">
              We could not find matching tools for that description. Try adding more detail about your industry or challenges.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={handleRetry} variant="primary" className="rounded-xl">
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate again
              </Button>
              <Button onClick={() => router.push('/')} variant="secondary" className="rounded-xl">
                Edit description
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {sorted.map((recommendation, index) => {
              const Icon = getRecommendationIcon(recommendation);
              const difficultyConfig = getDifficultyConfig(recommendation.difficulty);
              const DiffIcon = difficultyConfig.Icon;
              return (
                <motion.div
                  key={recommendation.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.2),
                    duration: 0.28,
                    ease: easeOut,
                  }}
                  className="h-full"
                >
                  <Card className="bg-primary p-6 rounded-2xl border border-primary hover:border-secondary transition-[border-color] duration-200 flex flex-col h-full shadow-sm">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent flex-shrink-0">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h2 className="text-lg font-semibold text-primary leading-tight font-display tracking-[-0.01em]">
                          {recommendation.title}
                        </h2>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 ${getCategoryClass(
                          recommendation.category
                        )}`}
                      >
                        {recommendation.category}
                      </span>
                    </div>

                    <p className="text-sm text-secondary mb-5 leading-relaxed flex-grow">
                      {recommendation.description}
                    </p>

                    {(recommendation.suggestedTools?.length ?? 0) > 0 && (
                      <div className="mb-5">
                        <span className="text-xs font-medium text-tertiary block mb-2">
                          Suggested tools
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {recommendation.suggestedTools.map((tool) => (
                            <span
                              key={tool}
                              className="px-2 py-0.5 bg-tertiary text-secondary text-xs rounded-md font-medium"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-primary flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-secondary">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${difficultyConfig.text}`}
                        aria-label={difficultyConfig.label}
                      >
                        <DiffIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        {recommendation.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                        <span className="font-medium text-primary tabular-nums">
                          {recommendation.timeToImplement}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                        <span className="font-medium text-primary tabular-nums">
                          {recommendation.estimatedCost}
                        </span>
                      </span>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        <ConnectWithMeSection onConnectClick={() => setShowConsultationModal(true)} />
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
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-11 h-11 sm:w-12 sm:h-12 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-full shadow-lg z-40 flex items-center justify-center border border-primary cursor-pointer active:scale-[0.97] transition-transform duration-160"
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
    <Suspense fallback={<ResultsSkeleton />}>
      <ResultsContent />
    </Suspense>
  );
}
