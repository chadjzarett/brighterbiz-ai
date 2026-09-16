'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Calendar, X } from 'lucide-react';

interface FloatingConnectButtonProps {
  onConnectClick: () => void;
}

const easeOut = [0.23, 1, 0.32, 1] as const;

export default function FloatingConnectButton({ onConnectClick }: FloatingConnectButtonProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 400;
      const connectSection = document.querySelector('[data-connect-section]');
      let isMainSectionVisible = false;

      if (connectSection) {
        const rect = connectSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        isMainSectionVisible = rect.top < windowHeight && rect.bottom > 0;
      }

      setIsVisible(scrolled && !isMainSectionVisible);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = () => {
    onConnectClick();
    setIsExpanded(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: 0.22, ease: easeOut }}
          className="fixed left-4 bottom-24 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-40"
        >
          <div className="flex items-center">
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: easeOut }}
                  className="bg-primary rounded-xl shadow-xl border border-primary mr-3 overflow-hidden max-w-[16rem]"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-primary text-sm">
                        Need implementation help?
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsExpanded(false)}
                        className="text-tertiary hover:text-primary ml-2 p-1 cursor-pointer"
                        aria-label="Close"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-secondary text-xs mb-3 leading-relaxed">
                      Free 30-minute consult with an AI implementation expert.
                    </p>
                    <Button
                      onClick={handleClick}
                      variant="primary"
                      size="sm"
                      className="w-full rounded-lg"
                    >
                      Schedule Consultation
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-14 h-14 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 rounded-full shadow-lg transition-[transform,opacity] duration-160 flex items-center justify-center border border-primary cursor-pointer active:scale-[0.97]"
              aria-label="Need help implementing these solutions?"
              aria-expanded={isExpanded}
            >
              <Calendar className="w-6 h-6" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
