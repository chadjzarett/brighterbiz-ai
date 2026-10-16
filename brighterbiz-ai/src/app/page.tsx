'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Check, Camera, Utensils, Lightbulb, Users, ArrowRight, Menu, X,
  Brain, Fingerprint, Zap, MessageCircle, Wrench, Star
} from 'lucide-react';
import { EnhancedForm } from '@/components/EnhancedForm';
import { SectionWrapper } from '@/components/SmoothNavigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import HomePageConsultationModal from '@/components/HomePageConsultationModal';
import Footer from '@/components/Footer';
import { ChatHandoff } from '@/components/chat/ChatHandoff';

const easeOut = [0.23, 1, 0.32, 1] as const;

export default function Home() {
  const [placeholderText, setPlaceholderText] = useState(
    'I run a small bakery in downtown Portland'
  );
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [handoffText, setHandoffText] = useState<string | null>(null);
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const businessSuggestions = useMemo(() => [
    'I run a small bakery in downtown Portland',
    'I own a coffee shop downtown',
    'I have a fitness studio',
    'I operate a dental practice',
    'I run an online boutique',
    'I own a restaurant',
    'I have a photography business',
    'I run a consulting firm'
  ], []);

  const navigationItems = [
    { id: 'hero', label: 'Home', icon: <Star className="w-5 h-5" /> },
    { id: 'how-it-works', label: 'How it works', icon: <Zap className="w-5 h-5" /> },
    { id: 'features', label: 'Features', icon: <Wrench className="w-5 h-5" /> },
    { id: 'examples', label: 'Examples', icon: <Users className="w-5 h-5" /> },
    { id: 'faq', label: 'FAQ', icon: <Brain className="w-5 h-5" /> }
  ];

  // Calm placeholder rotation — pause long between cycles, no char-by-char when reduced motion
  useEffect(() => {
    if (reduceMotion) {
      setPlaceholderText(businessSuggestions[0]);
      return;
    }

    const hold = setTimeout(() => {
      setCurrentSuggestionIndex((prev) => (prev + 1) % businessSuggestions.length);
    }, 5000);

    return () => clearTimeout(hold);
  }, [currentSuggestionIndex, businessSuggestions, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    setPlaceholderText(businessSuggestions[currentSuggestionIndex]);
  }, [currentSuggestionIndex, businessSuggestions, reduceMotion]);

  const handleMobileNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 120);
  };

  useEffect(() => {
    router.prefetch('/results');
  }, [router]);

  const handleGetRecommendations = async (businessInput: string) => {
    const description = businessInput.trim();
    if (!reduceMotion) {
      setHandoffText(description);
      await new Promise((resolve) => setTimeout(resolve, 420));
    }
    router.push(`/results?business=${encodeURIComponent(description)}`);
  };

  const scrollToInputField = () => {
    document.querySelector('#hero-input-section')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const fadeUp = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 8 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: easeOut } },
      };

  return (
    <div className="bg-primary min-h-[100dvh]">
      <ChatHandoff text={handoffText} />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-primary/90 backdrop-blur-lg border border-primary rounded-full surface-nav px-5 sm:px-6 lg:px-7">
            <div className="flex justify-between items-center py-2">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
                className="flex items-center gap-2.5 cursor-pointer active:scale-[0.97] transition-transform duration-160"
                aria-label="BrighterBiz.ai — back to top"
              >
                <div className="w-8 h-8 bg-zinc-950 dark:bg-zinc-100 rounded-full flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-white dark:text-zinc-950" />
                </div>
                <span className="text-base font-semibold text-primary tracking-[-0.01em]">BrighterBiz.ai</span>
              </button>

              <nav className="hidden md:flex items-center gap-1">
                {navigationItems.slice(1).map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="text-secondary hover:text-primary transition-colors duration-160 text-sm font-medium px-3 py-1.5 rounded-full hover:bg-tertiary/60"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="ml-1"><ThemeToggle /></div>
                <Button onClick={scrollToInputField} variant="primary" size="sm" className="rounded-full ml-1">
                  Try For Free
                </Button>
              </nav>

              <div className="flex md:hidden items-center gap-2">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 text-secondary hover:text-primary hover:bg-tertiary rounded-full transition-colors duration-160 cursor-pointer"
                  aria-label="Toggle menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: easeOut }}
                  className="md:hidden border-t border-primary overflow-hidden"
                >
                  <nav className="py-3 space-y-1 px-1">
                    {navigationItems.slice(1).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleMobileNavClick(item.id)}
                        className="block w-full text-left px-4 py-2.5 text-secondary hover:text-primary hover:bg-tertiary rounded-full transition-colors text-sm font-medium cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                    <div className="px-3 pt-2">
                      <Button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          scrollToInputField();
                        }}
                        variant="primary"
                        size="sm"
                        className="w-full rounded-full"
                      >
                        Try For Free
                      </Button>
                    </div>
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Asymmetric Hero */}
      <SectionWrapper id="hero" className="pt-28 md:pt-32 pb-16 md:pb-20 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.035]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(var(--color-text-primary)) 0.5px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-0 right-0 w-[55%] h-full pointer-events-none hidden lg:block"
          style={{
            background: 'radial-gradient(ellipse at 80% 30%, rgb(var(--color-accent) / 0.06) 0%, transparent 55%)',
          }}
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto relative">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Copy — left */}
            <motion.div
              className="lg:col-span-5"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: reduceMotion
                    ? {}
                    : { staggerChildren: 0.06, delayChildren: 0.05 },
                },
              }}
            >
              <motion.p variants={fadeUp} className="text-xs tracking-[0.18em] text-accent uppercase mb-4 font-semibold">
                Free AI-native plan for small businesses
              </motion.p>
              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-primary leading-[1.05] tracking-[-0.035em] font-hero mb-5"
              >
                AI tools that could save your business{' '}
                <span className="font-accent italic text-accent font-normal">thousands</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-base md:text-lg text-secondary leading-relaxed max-w-[36ch] mb-6">
                Describe what you do in one sentence. Get specific tools, costs, and setup steps — no account required.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-x-5 gap-y-2">
                {['No signup', 'No credit card', 'Results in seconds'].map((text) => (
                  <div key={text} className="flex items-center gap-2 text-secondary">
                    <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span className="text-sm font-medium">{text}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Form — right */}
            <motion.div
              id="hero-input-section"
              className="lg:col-span-7"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : 0.1, ease: easeOut }}
            >
              <div className="hero-form-wrapper relative">
                <div className="relative rounded-2xl p-5 md:p-7 surface-card hero-form-card">
                  <EnhancedForm
                    onSubmit={handleGetRecommendations}
                    placeholder={placeholderText}
                  />
                </div>
                <p className="mt-4 text-center lg:text-left text-sm text-tertiary">
                  Owners in retail, hospitality, and services use this to find tools that fit their budget — not generic AI advice.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </SectionWrapper>

      {/* How it works — zig-zag, not 3 equal cards */}
      <SectionWrapper id="how-it-works" className="py-20 md:py-28 bg-secondary relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="mb-14 md:mb-16 max-w-xl">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">How it works</p>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-display tracking-[-0.02em]">
              From one sentence to a clear plan
            </h2>
            <p className="text-secondary leading-relaxed">
              No signup, no learning curve. Tell us what you do — we return tools you can act on.
            </p>
          </div>

          <div className="space-y-10 md:space-y-14">
            {[
              {
                n: '01',
                title: 'Describe your business',
                description: 'Plain English is enough. Industry, size, and what eats your time — one sentence works.',
                align: 'left' as const,
              },
              {
                n: '02',
                title: 'We match real tools',
                description: 'Recommendations are filtered for cost, setup time, and difficulty so you are not buried in options.',
                align: 'right' as const,
              },
              {
                n: '03',
                title: 'Leave with an AI-native plan',
                description: 'Prioritized recommendations with estimated cost and time — not vague “use AI” advice.',
                align: 'left' as const,
              },
            ].map((step) => (
              <div
                key={step.n}
                className={`flex flex-col md:flex-row md:items-end gap-4 md:gap-10 ${
                  step.align === 'right' ? 'md:flex-row-reverse md:text-right' : ''
                }`}
              >
                <span className="text-5xl md:text-6xl font-extrabold font-hero tracking-tighter text-accent/20 leading-none shrink-0">
                  {step.n}
                </span>
                <div className={`max-w-md ${step.align === 'right' ? 'md:ml-auto' : ''}`}>
                  <h3 className="text-xl font-semibold text-primary mb-2 font-display tracking-[-0.01em]">
                    {step.title}
                  </h3>
                  <p className="text-secondary text-sm md:text-base leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionWrapper>

      {/* Features — asymmetric, less card-clone */}
      <SectionWrapper id="features" className="py-20 md:py-28 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="mb-12 md:mb-14 max-w-xl">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">Features</p>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-display tracking-[-0.02em]">
              Advice you can actually act on
            </h2>
            <p className="text-secondary leading-relaxed">
              Built for owners who don&apos;t have time to research AI — specific, fast, and written in plain English.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
            <div className="md:col-span-7 border-t border-primary pt-8">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
                <Fingerprint className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3 font-display tracking-[-0.01em]">
                Personalized, not generic
              </h3>
              <p className="text-secondary leading-relaxed max-w-[44ch]">
                A bakery gets different advice than a law firm. Recommendations follow your industry, size, and goals.
              </p>
            </div>

            <div className="md:col-span-5 rounded-2xl p-8 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950">
              <div className="w-10 h-10 rounded-xl bg-white/10 dark:bg-zinc-950/10 flex items-center justify-center mb-5">
                <Zap className="w-5 h-5" />
              </div>
              <p className="text-4xl font-extrabold font-display leading-none mb-2 tracking-tight">Seconds</p>
              <p className="text-sm opacity-70 leading-relaxed">
                From description to a prioritized list of tools — without creating an account.
              </p>
            </div>

            <div className="md:col-span-5 border-t border-primary pt-8">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
                <MessageCircle className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3 font-display tracking-[-0.01em]">
                Zero jargon
              </h3>
              <p className="text-secondary leading-relaxed max-w-[40ch]">
                Plain English only. If you can read an email, you can follow the plan.
              </p>
            </div>

            <div className="md:col-span-7 border-t border-primary pt-8">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
                <Wrench className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3 font-display tracking-[-0.01em]">
                Real tools, real steps
              </h3>
              <p className="text-secondary leading-relaxed max-w-[44ch]">
                Named tools, estimated costs, setup time, and difficulty — not “improve efficiency with AI.”
              </p>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* Examples */}
      <SectionWrapper id="examples" className="py-20 md:py-28 bg-secondary relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="mb-12 md:mb-16 max-w-xl">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">Examples</p>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-display tracking-[-0.02em]">
              Built for businesses like yours
            </h2>
            <p className="text-secondary leading-relaxed">
              Sample plans showing the kind of specificity you get — tools, impact, and setup time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 rounded-2xl surface-card p-8 md:p-10">
              <div className="flex items-center gap-3.5 mb-7">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center ring-1 ring-amber-500/20">
                  <Lightbulb className="w-6 h-6 text-amber-700 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-primary font-display tracking-[-0.01em]">Riverside Bakery</h3>
                  <p className="text-sm text-secondary">Portland, OR · 12 employees</p>
                </div>
              </div>

              <div className="space-y-2.5 mb-7 divide-y divide-primary">
                {[
                  { tool: 'Inventory Forecasting', tag: 'Analytics', impact: '~$2.4k/mo waste cut', setup: '2 hrs' },
                  { tool: 'Social Caption Generator', tag: 'Marketing', impact: 'More posts, less time', setup: '15 min' },
                  { tool: 'Staff Scheduling Assist', tag: 'Operations', impact: '~8 hrs/wk back', setup: '1 hr' },
                ].map((rec) => (
                  <div key={rec.tool} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h4 className="font-semibold text-primary text-sm truncate">{rec.tool}</h4>
                        <span className="shrink-0 text-[11px] text-accent font-medium">{rec.tag}</span>
                      </div>
                      <p className="text-xs text-tertiary">Setup: {rec.setup}</p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-primary tabular-nums">{rec.impact}</p>
                  </div>
                ))}
              </div>

              <p className="text-sm text-secondary pt-5 border-t border-primary">
                Modeled annual impact in this sample: <span className="font-semibold text-primary">~$41k</span>
              </p>
            </div>

            <div className="md:col-span-5 flex flex-col gap-5">
              <div className="rounded-2xl surface-card p-7 flex-1">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-rose-500/10 flex items-center justify-center ring-1 ring-rose-500/20">
                    <Utensils className="w-5 h-5 text-rose-700 dark:text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary font-display">Nonna&apos;s Table</h3>
                    <p className="text-xs text-secondary">Chicago, IL · 8 employees</p>
                  </div>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex justify-between gap-3 border-b border-primary pb-3">
                    <span className="text-primary font-medium">AI phone ordering</span>
                    <span className="text-secondary text-xs shrink-0">Fewer missed calls</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span className="text-primary font-medium">Menu pricing assist</span>
                    <span className="text-secondary text-xs shrink-0">~+22% avg ticket</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-primary bg-primary p-7 flex-1">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/10 flex items-center justify-center ring-1 ring-sky-500/20">
                    <Camera className="w-5 h-5 text-sky-700 dark:text-sky-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary font-display">Frame &amp; Light Studio</h3>
                    <p className="text-xs text-secondary">Austin, TX · Solo</p>
                  </div>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex justify-between gap-3 border-b border-primary pb-3">
                    <span className="text-primary font-medium">Photo enhancement</span>
                    <span className="text-secondary text-xs shrink-0">Faster edits</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span className="text-primary font-medium">Booking chatbot</span>
                    <span className="text-secondary text-xs shrink-0">24/7 inquiries</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 md:mt-14 flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-secondary text-sm md:text-base flex-1">
              Every business gets a unique AI-native plan — these are illustrations of the format.
            </p>
            <Button onClick={scrollToInputField} variant="primary" size="lg" className="rounded-xl group/cta shrink-0">
              Get Your Free AI-Native Plan
              <ArrowRight className="w-4 h-4 ml-1 group-hover/cta:translate-x-0.5 transition-transform duration-160" />
            </Button>
          </div>
        </div>
      </SectionWrapper>

      {/* FAQ */}
      <SectionWrapper id="faq" className="py-20 md:py-28 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="mb-12 max-w-lg">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">Support</p>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-display tracking-[-0.02em]">
              Frequently asked questions
            </h2>
            <p className="text-secondary leading-relaxed">
              Straight answers about how BrighterBiz works.
            </p>
          </div>

          <Accordion>
            {[
              {
                question: "How does BrighterBiz.ai work?",
                answer: "Describe your business in plain English. We analyze your needs and return personalized recommendations with difficulty, cost, and setup time — focused on tools you can start using without a technical team."
              },
              {
                question: "Is this really free?",
                answer: "Yes. No credit card, no hidden fees, no account required."
              },
              {
                question: "What kind of recommendations will I get?",
                answer: "Suggestions tailored to your business — automation, customer service, marketing, operations, and more. Each includes implementation difficulty, estimated cost, and setup time."
              },
              {
                question: "Do I need technical skills?",
                answer: "No. We prioritize tools you can set up with minimal technical knowledge, with clear guidance included."
              },
              {
                question: "Is my business information kept private?",
                answer: "We don't store your business description permanently and never sell your information. Data is used to generate recommendations and processed securely."
              },
              {
                question: "How fast do I get results?",
                answer: "Usually within seconds after you submit. You go straight to your plan — no account wall."
              },
              {
                question: "Can I get help implementing the recommendations?",
                answer: null
              }
            ].map((faq, index) => (
              <AccordionItem key={faq.question}>
                <AccordionTrigger
                  isOpen={openFaqIndex === index}
                  onToggle={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                >
                  <span className="font-semibold text-primary text-base md:text-lg font-display">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent isOpen={openFaqIndex === index}>
                  {faq.answer ?? (
                    <>
                      Yes. Free consultation sessions are available to discuss tools, budget fit, and an implementation plan.
                      <button
                        type="button"
                        onClick={() => setShowConsultationModal(true)}
                        className="mt-3 inline-flex items-center gap-1.5 text-accent hover:opacity-80 font-medium transition-opacity duration-160 rounded-lg hover:bg-accent-muted px-2.5 py-1.5 -ml-2.5 text-sm cursor-pointer"
                      >
                        Schedule a Free Consultation
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-10 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-secondary">Still have questions?</span>
            <button
              type="button"
              onClick={() => setShowConsultationModal(true)}
              className="text-accent hover:opacity-80 font-semibold transition-opacity duration-160 cursor-pointer"
            >
              Talk to us
            </button>
          </div>
        </div>
      </SectionWrapper>

      {/* CTA */}
      <SectionWrapper id="cta" className="relative overflow-hidden">
        <div className="bg-zinc-950 dark:bg-zinc-100 relative">
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 0.5px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
            aria-hidden="true"
          />
          <div className="max-w-5xl mx-auto px-4 py-20 md:py-28 relative grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <p className="text-xs tracking-[0.18em] text-accent uppercase mb-4 font-semibold">Get started</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white dark:text-zinc-950 mb-4 leading-[1.08] tracking-[-0.03em] font-hero">
                Your AI-native plan is{' '}
                <span className="font-accent italic font-normal text-accent">one sentence</span> away
              </h2>
              <p className="text-base text-zinc-400 dark:text-zinc-500 max-w-md leading-relaxed">
                Describe your business, get a prioritized list of tools, and decide what to try first.
              </p>
            </div>
            <div className="md:col-span-5 md:flex md:justify-end">
              <Button
                onClick={scrollToInputField}
                className="px-8 py-3.5 text-base text-zinc-950 dark:text-white font-semibold rounded-xl bg-white dark:bg-zinc-950 border border-white/15 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 min-h-[48px] group/cta"
              >
                Try For Free
                <ArrowRight className="w-4 h-4 ml-2 group-hover/cta:translate-x-0.5 transition-transform duration-160" />
              </Button>
            </div>
          </div>
        </div>
      </SectionWrapper>

      <Footer />

      <HomePageConsultationModal
        isOpen={showConsultationModal}
        onClose={() => setShowConsultationModal(false)}
      />
    </div>
  );
}
