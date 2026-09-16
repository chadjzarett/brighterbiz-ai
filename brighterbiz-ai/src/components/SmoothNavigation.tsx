'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useSmoothScroll } from '@/lib/hooks';
import { ChevronUp } from 'lucide-react';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface SmoothNavigationProps {
  items: NavigationItem[];
  className?: string;
}

export const SmoothNavigation = ({ items, className = '' }: SmoothNavigationProps) => {
  const [activeSection, setActiveSection] = useState('hero');
  const [isVisible, setIsVisible] = useState(false);
  const { scrollToSection } = useSmoothScroll();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;

      setIsVisible(scrollY > windowHeight * 0.5);

      const sections = items.map(item => item.id);
      let currentSection = 'hero';

      sections.forEach(sectionId => {
        const element = document.getElementById(sectionId);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= windowHeight * 0.3 && rect.bottom >= windowHeight * 0.3) {
            currentSection = sectionId;
          }
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [items]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className={`fixed right-6 top-1/2 transform -translate-y-1/2 z-40 ${className}`}
          >
            <div className="bg-primary/90 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-primary">
              <div className="flex flex-col space-y-2">
                {items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-[background-color,color,transform] duration-160 border cursor-pointer active:scale-[0.97] ${
                      activeSection === item.id
                        ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-md border-zinc-950 dark:border-zinc-100'
                        : 'bg-tertiary text-secondary hover:bg-hover border-primary'
                    }`}
                    aria-label={item.label}
                    title={item.label}
                  >
                    {item.icon}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVisible && (
          <motion.button
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 w-12 h-12 bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-full shadow-lg hover:shadow-xl transition-[transform,box-shadow] duration-200 z-40 flex items-center justify-center border border-primary cursor-pointer active:scale-[0.97]"
            aria-label="Scroll to top"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export const SectionWrapper = ({
  children,
  id,
  className = '',
  threshold = 0.12,
}: {
  children: React.ReactNode;
  id: string;
  className?: string;
  threshold?: number;
}) => {
  const reduceMotion = useReducedMotion();
  const [ref, inView] = useInView({
    threshold,
    triggerOnce: true,
  });

  return (
    <motion.section
      ref={ref}
      id={id}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={inView || reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
};
