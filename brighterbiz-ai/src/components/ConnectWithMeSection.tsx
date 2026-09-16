'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check } from 'lucide-react';

interface ConnectWithMeSectionProps {
  onConnectClick: () => void;
}

const easeOut = [0.23, 1, 0.32, 1] as const;

export default function ConnectWithMeSection({ onConnectClick }: ConnectWithMeSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: easeOut }}
      className="mt-16 sm:mt-20"
      data-connect-section
    >
      <div className="bg-zinc-950 dark:bg-zinc-100 rounded-2xl relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 0.5px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative px-6 sm:px-10 py-12 sm:py-14 grid md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-7">
            <p className="text-xs tracking-[0.18em] text-accent uppercase mb-3 font-semibold">
              Next steps
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white dark:text-zinc-950 mb-3 leading-[1.1] tracking-[-0.025em] font-hero">
              Ready to put these{' '}
              <span className="font-accent italic font-normal text-accent">into action</span>?
            </h2>
            <p className="text-base text-zinc-400 dark:text-zinc-500 max-w-md leading-relaxed">
              Free 30-minute consult with an implementation expert — tailored to this roadmap.
            </p>
          </div>

          <div className="md:col-span-5 md:flex md:flex-col md:items-end gap-4">
            <Button
              onClick={onConnectClick}
              className="px-7 py-3.5 text-base text-zinc-950 dark:text-white font-semibold rounded-xl bg-white dark:bg-zinc-950 border border-white/15 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 min-h-[48px] group/cta w-full sm:w-auto"
            >
              Schedule Free Consultation
              <ArrowRight className="w-4 h-4 ml-2 group-hover/cta:translate-x-0.5 transition-transform duration-160" />
            </Button>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 md:mt-0 md:justify-end">
              {['No commitment', 'Tailored to you'].map((text) => (
                <div key={text} className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-500">
                  <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span className="text-sm">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
