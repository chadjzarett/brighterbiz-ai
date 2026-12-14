'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calculator, Lightbulb, Menu, X } from 'lucide-react';
import { EnhancedForm } from '@/components/EnhancedForm';
import { SectionWrapper } from '@/components/SmoothNavigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import HomePageConsultationModal from '@/components/HomePageConsultationModal';
import Footer from '@/components/Footer';
import { ChatHandoff } from '@/components/chat/ChatHandoff';
import { HowItWorks } from '@/components/HowItWorks';
import Stats from '@/components/ui/stats-05';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CALCULATOR_PATH } from '@/lib/calculator-content';

const easeOut = [0.23, 1, 0.32, 1] as const;

const faqs = [
  {
    question: 'Is this really free?',
    answer: 'Yes. No card, no account. A consult is optional.',
  },
  {
    question: 'Do I need technical skills?',
    answer: 'No. The chat explains the gap. The consult is where you decide what to set up.',
  },
  {
    question: 'What do I get from the chat?',
    answer:
      'A short plan for your business: a few practical ways AI could return time or money, including a tool built around how you work, with a rough sense of effort and cost. Those ranges are planning estimates, not quotes.',
  },
  {
    question: 'Who is this for?',
    answer:
      'Owners of small and mid-sized businesses who want a practical look at where AI could help. It is written for the business, not as a catalog of tools.',
  },
  {
    question: 'How long does it take?',
    answer:
      'Describe the business and a first plan comes back in the same chat. Follow-up questions stay in that session.',
  },
  {
    question: 'What if an idea does not fit?',
    answer:
      'Ask to swap it. The chat can replace a recommendation with another option for the same business.',
  },
  {
    question: 'Is my business information kept private?',
    answer: 'Your description is used to generate that session. It is not stored as an account and is not sold.',
  },
  {
    question: 'Can I ask follow-up questions?',
    answer: 'Yes. About 10 questions per session, then the chat points you to a free consult or a new search.',
  },
  {
    question: 'What happens on a consult?',
    answer:
      'A free conversation about which idea is worth building, and how. We follow up within a day or two to find a time. Nothing is sold on the form.',
  },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navSolid, setNavSolid] = useState(false);
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [handoffText, setHandoffText] = useState<string | null>(null);
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const navigationItems: { id: string; label: string; href?: string }[] = [
    { id: 'hero', label: 'Home' },
    { id: 'how-it-works', label: 'How it works' },
    { id: 'results', label: 'Results' },
    { id: 'calculator', label: 'Savings calculator', href: CALCULATOR_PATH },
    { id: 'faq', label: 'FAQ' },
  ];

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleMobileNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    setTimeout(() => scrollToSection(sectionId), 120);
  };

  useEffect(() => {
    router.prefetch('/results');
  }, [router]);

  useEffect(() => {
    const onScroll = () => {
      const wash = document.querySelector('.hero-wash');
      if (!wash) return;
      setNavSolid(wash.getBoundingClientRect().bottom <= 72);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <div className="relative min-h-[100dvh] bg-paper">
      <div aria-hidden className="hero-wash pointer-events-none absolute inset-x-0 top-0 h-[120dvh]" />
      <ChatHandoff text={handoffText} />

      <header className={`fixed inset-x-0 top-0 z-50 ${navSolid ? 'bg-paper' : 'bg-transparent'}`}>
        <div className="grid h-[72px] w-full grid-cols-[auto_1fr_auto] items-center px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
            className="flex cursor-pointer items-center gap-2.5 active:scale-[0.98] transition-transform duration-160"
            aria-label="BrighterBiz.ai — back to top"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary bg-zinc-950 dark:bg-zinc-100">
              <Lightbulb className="size-[18px] text-white dark:text-black" />
            </span>
            <span className="text-[1.15rem] font-semibold tracking-tight text-primary">
              BrighterBiz.ai
            </span>
          </button>

          <nav className="hidden items-center justify-center gap-8 md:flex">
            {navigationItems.slice(1).map((item) =>
              item.href ? (
                <Link
                  key={item.id}
                  href={item.href}
                  className="nav-link text-[15px] font-normal tracking-[-0.011em] text-secondary hover:text-primary"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="nav-link text-[15px] font-normal tracking-[-0.011em] text-secondary hover:text-primary"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="col-start-3 hidden items-center gap-3 md:flex">
            <ThemeToggle />
            <button type="button" onClick={scrollToInputField} className="cta-pill cta-pill-lg">
              Try for free
            </button>
          </div>

          <div className="col-start-3 flex items-center justify-end gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="-mr-2 cursor-pointer rounded-full p-2 text-zinc-950 transition-colors duration-160 hover:bg-zinc-950/5 dark:text-zinc-50 dark:hover:bg-white/10"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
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
              className="md:hidden overflow-hidden"
            >
              <nav className="flex flex-col px-5 pb-5 sm:px-8 lg:px-10">
                {navigationItems.slice(1).map((item) =>
                  item.href ? (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-3 text-left text-[15px] text-zinc-600 transition-colors duration-160 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMobileNavClick(item.id)}
                      className="cursor-pointer py-3 text-left text-[15px] text-zinc-600 transition-colors duration-160 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      {item.label}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollToInputField();
                  }}
                  className="cta-pill cta-pill-lg mt-2 w-full"
                >
                  Try for free
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SectionWrapper id="hero" className="relative flex min-h-[120dvh] flex-col justify-center overflow-hidden px-4 pb-32 pt-28 md:pb-40 md:pt-32">
        <motion.div
          className="max-w-3xl mx-auto flex flex-col items-center text-center"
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
          <motion.h1
            variants={fadeUp}
            className="hero-headline mb-12 text-[2.65rem] font-medium leading-[1.06] tracking-[-0.042em] sm:text-5xl md:mb-16 lg:text-[3.75rem]"
          >
            See what your business is missing
          </motion.h1>
          <motion.div
            id="hero-input-section"
            variants={fadeUp}
            className="w-full text-left"
          >
            <div className="hero-form-wrapper relative">
              <EnhancedForm onSubmit={handleGetRecommendations} showHint={false} />
            </div>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-8 max-w-[32rem] text-center text-[15px] leading-relaxed text-[rgb(120,120,128)] md:text-base dark:text-secondary">
            Describe what your business does, and be sure to include your
            <br />
            location, website, and social media links if applicable.
          </motion.p>
        </motion.div>
      </SectionWrapper>

      {/* How it works */}
      <SectionWrapper id="how-it-works" className="relative overflow-hidden pt-6 pb-6 md:pt-8 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <HowItWorks onSeePlan={scrollToInputField} />
        </div>
      </SectionWrapper>

      <SectionWrapper id="results" className="pt-12 pb-20 md:pt-16 md:pb-28 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Stats />
          <Link
            href={CALCULATOR_PATH}
            className="group mt-4 flex flex-col gap-5 rounded-xl border border-primary bg-primary p-6 shadow-[var(--highlight-hairline),var(--elevate-sm)] transition-[border-color,transform] duration-200 hover:border-secondary active:scale-[0.995] sm:flex-row sm:items-center sm:justify-between sm:p-7"
          >
            <div className="flex items-start gap-4">
              <Calculator className="mt-0.5 size-8 shrink-0 stroke-[1.75px] text-amber-500" aria-hidden="true" />
              <div>
                <h3 className="text-xl font-semibold tracking-[-0.02em] text-primary">
                  What would AI save your business?
                </h3>
                <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-secondary">
                  The AI savings calculator turns your weekly hours into hours back and dollars saved, across six areas. Two steps, about a minute.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-medium text-primary">
              Open the calculator
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </Link>
          <button type="button" onClick={scrollToInputField} className="cta-pill mt-10">
            Try for free
          </button>
        </div>
      </SectionWrapper>

      {/* FAQ */}
      <SectionWrapper id="faq" className="pt-8 pb-16 md:pt-10 md:pb-20 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.02em] text-primary md:text-4xl">
            Questions
          </h2>

          <Accordion className="max-w-3xl">
            {faqs.map((faq) => {
              const isOpen = openFaq === faq.question;
              return (
                <AccordionItem key={faq.question}>
                  <AccordionTrigger
                    isOpen={isOpen}
                    onToggle={() => setOpenFaq(isOpen ? null : faq.question)}
                  >
                    <span className="text-[15px] font-medium text-primary">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent isOpen={isOpen}>{faq.answer}</AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>

          <button type="button" onClick={() => setShowConsultationModal(true)} className="cta-pill mt-6">
            Talk to us
          </button>
        </div>
      </SectionWrapper>

      <section className="bg-black px-5 py-28 text-center sm:px-8 md:py-36 dark:bg-white">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/45 dark:text-black/45">
          Ready to get started?
        </p>
        <h2 className="mx-auto mt-5 max-w-[14ch] text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:max-w-none sm:text-5xl lg:text-[3.35rem] dark:text-black">
          Start with one sentence
        </h2>
        <p className="mx-auto mt-5 max-w-[22rem] text-[15px] leading-relaxed text-white/60 sm:max-w-none md:text-base dark:text-black/60">
          Describe the business. A short plan
          <br />
          comes back in the same chat.
        </p>
        <button
          type="button"
          onClick={scrollToInputField}
          className="mt-10 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-white px-6 text-[15px] font-medium tracking-[-0.01em] text-zinc-950 shadow-[0_8px_32px_rgb(255_255_255/0.22)] transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[0_10px_36px_rgb(255_255_255/0.32)] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none dark:bg-zinc-950 dark:text-white dark:shadow-[0_8px_32px_rgb(0_0_0/0.18)] dark:hover:shadow-[0_10px_36px_rgb(0_0_0/0.28)]"
        >
          Try for free
        </button>
        <p className="mt-8 text-[13px] tracking-wide text-white/40 dark:text-black/40">
          No credit card · No account · A consult is optional
        </p>
      </section>

      <Footer />

      <HomePageConsultationModal
        isOpen={showConsultationModal}
        onClose={() => setShowConsultationModal(false)}
      />
    </div>
  );
}
