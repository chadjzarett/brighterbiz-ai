'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import HomePageConsultationModal from '@/components/HomePageConsultationModal';

export function ConsultButton({ label = 'Book a free consult' }: { label?: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-[14px] font-medium tracking-[-0.01em] text-white transition-transform duration-160 hover:-translate-y-px active:scale-[0.98] motion-reduce:transform-none dark:bg-white dark:text-zinc-950"
      >
        {label}
        <ArrowRight className="size-4" />
      </button>
      <HomePageConsultationModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
