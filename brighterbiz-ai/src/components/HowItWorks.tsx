'use client';

import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { getCategoryClass } from '@/lib/recommendations';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  {
    n: '01',
    title: 'Describe the business',
    description: 'Tell us who you are and what you do, and the work you want off your plate. One sentence is enough.',
  },
  {
    n: '02',
    title: 'See what to build',
    description:
      'What’s already public, then four ideas we can build, with hours back and a savings estimate.',
  },
  {
    n: '03',
    title: 'Get it built',
    description: 'Contact us to get the build started, start saving time and money.',
  },
];

const ideas = [
  {
    index: '1',
    title: 'Morning-rush order taking',
    category: 'Customer Service',
    lead: true,
    description: 'Text-based chatbot that can take customer orders during the morning rush.',
    example: 'About 4 hrs a week · About $300 a month',
    actions: true,
  },
  {
    index: '2',
    title: 'The usual, ready to repeat',
    category: 'Sales',
    lead: false,
    description: 'A note when a regular is due for their usual order.',
    example: 'About 2 hrs a week · A few extra weekday visits',
    actions: false,
  },
];

function PhoneStatus() {
  return (
    <div className="relative h-[3.35rem] shrink-0">
      <div className="absolute left-1/2 top-[0.7rem] z-10 flex h-[1.65rem] w-[5.6rem] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[0.55rem]">
        <span className="size-[7px] rounded-full bg-[#0c1220] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]" />
      </div>
      <div className="absolute inset-x-0 top-[0.95rem] grid grid-cols-[1fr_5.6rem_1fr] items-center px-4">
        <span className="text-[13px] font-semibold leading-none tracking-[-0.02em] text-primary">9:41</span>
        <span />
        <div className="flex items-center justify-end gap-[3px] text-primary" aria-hidden="true">
          <svg width="15" height="11" viewBox="0 0 17 12" fill="currentColor">
            <rect x="0" y="7.5" width="3" height="4.5" rx="0.6" />
            <rect x="4.5" y="5" width="3" height="7" rx="0.6" />
            <rect x="9" y="2.4" width="3" height="9.6" rx="0.6" />
            <rect x="13.5" y="0" width="3" height="12" rx="0.6" />
          </svg>
          <svg width="14" height="11" viewBox="0 0 16 12" fill="none">
            <path d="M1.2 4.4a9 9 0 0 1 13.6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M3.6 6.8a5.6 5.6 0 0 1 8.8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="9.7" r="1.05" fill="currentColor" />
          </svg>
          <svg width="22" height="11" viewBox="0 0 25 12" fill="none">
            <rect x="0.6" y="0.6" width="21" height="10.8" rx="2.6" stroke="currentColor" strokeWidth="1.2" />
            <rect x="2.1" y="2.1" width="16.4" height="7.8" rx="1.3" fill="currentColor" />
            <path d="M23 4.1v3.8a2 2 0 0 0 0-3.8Z" fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function ChatPreview() {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useGSAP(
    () => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track || reduceMotion) return;

      const scrollPosition = (progress: number) => {
        const distance = Math.min(0, viewport.clientHeight - track.scrollHeight - 10);
        return distance * progress;
      };

      gsap.set('.chat-demo-follow-up', { autoAlpha: 0, y: 12 });

      const timeline = gsap.timeline({
        paused: true,
        repeat: -1,
        repeatDelay: 0.8,
        repeatRefresh: true,
        defaults: { ease: 'power2.inOut' },
      });

      timeline
        .to({}, { duration: 1.8 })
        .to(track, { y: () => scrollPosition(0.42), duration: 1.7 })
        .to({}, { duration: 1.15 })
        .to(track, { y: () => scrollPosition(0.76), duration: 1.55 })
        .to(
          '.chat-demo-follow-up',
          { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.32, ease: 'power3.out' },
          '-=0.65',
        )
        .to({}, { duration: 1.15 })
        .to(track, { y: () => scrollPosition(1), duration: 1.45 })
        .to({}, { duration: 2.2 })
        .to(track, { autoAlpha: 0, duration: 0.32, ease: 'power2.in' })
        .set(track, { y: 0 })
        .set('.chat-demo-follow-up', { autoAlpha: 0, y: 12 })
        .to(track, { autoAlpha: 1, duration: 0.46, ease: 'power2.out' });

      const trigger = ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top 82%',
        end: 'bottom 12%',
        onEnter: () => timeline.play(),
        onEnterBack: () => timeline.play(),
        onLeave: () => timeline.pause(),
        onLeaveBack: () => timeline.pause(),
      });

      return () => {
        trigger.kill();
        timeline.kill();
      };
    },
    { scope: rootRef, dependencies: [reduceMotion] },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none relative aspect-[71.6/147.6] w-[min(100%,18.75rem)] lg:h-[min(46rem,calc(100dvh-9.25rem))] lg:w-auto"
    >
      <span className="absolute top-[16%] -left-[2px] h-[1.15rem] w-[3px] rounded-l-[2px] bg-[#6b6b70]" />
      <span className="absolute top-[22%] -left-[2px] h-[2.15rem] w-[3px] rounded-l-[2px] bg-[#6b6b70]" />
      <span className="absolute top-[29%] -left-[2px] h-[2.15rem] w-[3px] rounded-l-[2px] bg-[#6b6b70]" />
      <span className="absolute top-[23%] -right-[2px] h-[3.35rem] w-[3px] rounded-r-[2px] bg-[#6b6b70]" />

      <div className="h-full rounded-[2.65rem] bg-[linear-gradient(160deg,#6a6a6e_0%,#2a2a2e_12%,#0c0c0e_42%,#1c1c1f_78%,#3a3a3e_100%)] p-px shadow-[0_24px_40px_-24px_rgb(0_0_0/0.55)]">
        <div className="h-full rounded-[2.6rem] bg-black p-[0.55rem]">
          <div className="relative flex h-full flex-col overflow-hidden rounded-[2.05rem] bg-white dark:bg-[rgb(28_26_24)]">
            <PhoneStatus />

            <div ref={viewportRef} className="min-h-0 flex-1 overflow-hidden px-3.5 pt-1">
              <div ref={trackRef} className="space-y-3 will-change-transform">
                <div className="flex justify-end">
                  <div className="user-bubble max-w-[92%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed text-primary">
                    I own a neighborhood coffee shop in downtown San Francisco.
                  </div>
                </div>

                <div className="space-y-2 text-[12.5px] leading-relaxed">
                  <p className="text-primary">A neighborhood coffee shop with posted hours and a public menu.</p>
                  <p className="text-secondary">
                    <span className="font-medium text-primary">Already in place. </span>
                    Posted hours, a menu, and a Google listing.
                  </p>
                  <p className="text-secondary">
                    <span className="font-medium text-primary">Missing. </span>
                    A reply when someone calls during the morning rush.
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-[14px] font-semibold leading-snug tracking-[-0.02em] text-primary">
                    Here are practical ways this business can get time back.
                  </h3>
                  <div className="mt-2 divide-y divide-[rgb(24_24_27/0.08)] dark:divide-white/10">
                    {ideas.map((idea) => (
                      <article key={idea.index} className="py-2.5 first:pt-1.5">
                        <div className="flex items-start gap-2.5">
                          <span className="w-3.5 shrink-0 pt-0.5 text-[12px] font-medium tabular-nums text-tertiary">
                            {idea.index}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-display text-[13px] font-semibold leading-snug tracking-[-0.015em] text-primary">
                                {idea.title}
                              </p>
                              {idea.lead ? (
                                <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-medium text-emerald-800 dark:text-emerald-300">
                                  Start here
                                </span>
                              ) : (
                                <span
                                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-medium ${getCategoryClass(idea.category)}`}
                                >
                                  {idea.category}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[12px] leading-relaxed text-secondary">{idea.description}</p>
                            <p className="mt-1 text-[11px] italic leading-relaxed text-secondary">
                              Example: {idea.example}
                            </p>
                            {idea.actions && (
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2">
                                {['More info', 'Contact us', 'Swap'].map((label) => (
                                  <span key={label} className="text-[11px] font-medium text-secondary">
                                    {label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="chat-demo-follow-up flex justify-end pt-1">
                  <div className="user-bubble max-w-[86%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed text-primary">
                    How much time could the first idea save?
                  </div>
                </div>

                <div className="chat-demo-follow-up space-y-2 pb-2 text-[12.5px] leading-relaxed">
                  <p className="text-primary">
                    About <span className="font-semibold">4 hours each week</span> during the morning rush.
                  </p>
                  <p className="text-secondary">
                    That is roughly $300 a month in recovered staff time, before any additional orders.
                  </p>
                  <div className="mt-3 rounded-2xl border border-black/[0.08] p-3 dark:border-white/10">
                    <p className="font-medium text-primary">Want help setting it up?</p>
                    <p className="mt-1 text-[11.5px] text-secondary">
                      Talk through the build with us. The consultation is free.
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-primary">Contact us</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 shrink-0 bg-white px-3 pb-2 pt-1.5 dark:bg-[rgb(28_26_24)]">
              <div className="flex items-center gap-2 rounded-full bg-black/[0.04] py-1 pl-3.5 pr-1 dark:bg-white/[0.06]">
                <p className="flex-1 truncate py-1.5 text-[12px] text-tertiary">Ask a follow-up…</p>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-tertiary">
                  <ArrowUp className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mx-auto mt-2 h-1 w-24 rounded-full bg-black/20 dark:bg-white/25" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HowItWorks({ onSeePlan }: { onSeePlan: () => void }) {
  return (
    <div className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-5 lg:row-start-1">
        <h2 className="mb-5 text-3xl font-semibold tracking-[-0.02em] text-primary md:mb-6 md:text-4xl">
          From one sentence to a clear plan
        </h2>
        <ol className="flex flex-col">
          {steps.map((step) => (
            <li
              key={step.n}
              className="border-b border-[rgb(24_24_27/0.08)] py-5 first:pt-0 last:border-b-0 last:pb-0 dark:border-white/10 md:py-6"
            >
              <p className="text-xs tabular-nums text-tertiary">{step.n}</p>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.02em] text-primary">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-secondary">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
        <button type="button" onClick={onSeePlan} className="cta-pill mt-8">
          See my plan
        </button>
      </div>
      <div className="flex justify-center lg:col-span-7 lg:col-start-6 lg:row-start-1">
        <ChatPreview />
      </div>
    </div>
  );
}
