'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useFormValidation } from '@/lib/hooks';

interface EnhancedFormProps {
  onSubmit: (data: string) => void | Promise<void>;
  placeholder?: string;
  className?: string;
}

const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

export const EnhancedForm = ({
  onSubmit,
  placeholder = "e.g., I run a small bakery in downtown Portland...",
  className = ''
}: EnhancedFormProps) => {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const { errors, isValid, validateField } = useFormValidation();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const initialViewportHeight = window.visualViewport?.height || window.innerHeight;

    const handleViewportChange = () => {
      if (window.visualViewport) {
        const currentHeight = window.visualViewport.height;
        const heightDifference = initialViewportHeight - currentHeight;
        setIsKeyboardOpen(heightDifference > 150);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }

    return () => {
      window.removeEventListener('resize', checkMobile);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
      }
    };
  }, []);

  useEffect(() => {
    if (isMobile && isKeyboardOpen && isFocused && textareaRef.current) {
      const t = setTimeout(() => {
        textareaRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'nearest'
        });
      }, 300);
      return () => clearTimeout(t);
    }
  }, [isKeyboardOpen, isFocused, isMobile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_LENGTH) {
      setInputValue(value);
      validateField('business', value, {
        required: true,
        minLength: MIN_LENGTH,
        maxLength: MAX_LENGTH
      });
    }
  };

  const handleSubmit = async () => {
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(inputValue);
    } catch {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && isValid && !isSubmitting) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const characterCount = inputValue.length;
  const isNearLimit = characterCount > MAX_LENGTH * 0.9;
  const isAtLimit = characterCount >= MAX_LENGTH;

  return (
    <div ref={formRef} className={`w-full max-w-3xl mx-auto ${className}`}>
      <div className="space-y-3">
        <label
          htmlFor="business-input"
          className="block text-sm font-medium text-secondary"
        >
          Describe your business
        </label>

        <div className="relative">
          <Textarea
            ref={textareaRef}
            id="business-input"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              setIsFocused(true);
              if (isMobile) setTimeout(() => setIsKeyboardOpen(true), 100);
            }}
            onBlur={() => {
              setIsFocused(false);
              if (isMobile) setTimeout(() => setIsKeyboardOpen(false), 100);
            }}
            placeholder={placeholder}
            rows={3}
            disabled={isSubmitting}
            aria-invalid={!!errors.business}
            aria-describedby={errors.business ? "business-error" : "business-hint"}
            className={`
              w-full px-4 py-3.5
              bg-tertiary text-primary
              border border-primary
              rounded-xl
              resize-none
              transition-[border-color,box-shadow] duration-200
              placeholder:text-tertiary
              focus:outline-none
              focus:border-accent
              focus:ring-4 focus:ring-accent/10
              disabled:opacity-50 disabled:cursor-not-allowed
              text-base
              ${errors.business ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}
            `}
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!isValid || isSubmitting}
          className={`
            w-full mt-3 py-3 px-6 rounded-xl
            text-sm font-semibold
            flex items-center justify-center gap-2
            transition-[transform,opacity,background-color,color] duration-160
            ease-[cubic-bezier(0.23,1,0.32,1)]
            active:scale-[0.97]
            disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100
            ${isValid && !isSubmitting
              ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer'
              : 'bg-tertiary text-secondary cursor-not-allowed'
            }
          `}
          title="Get Recommendations (Ctrl+Enter)"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Starting analysis...
            </>
          ) : (
            <>
              Get Recommendations
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>

        <div className="flex items-center justify-between gap-3">
          {!errors.business ? (
            <p id="business-hint" className="text-sm text-secondary">
              Be as specific as possible for better recommendations
            </p>
          ) : (
            <p
              id="business-error"
              role="alert"
              className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              {errors.business}
            </p>
          )}
          <div
            className={`
              text-xs font-medium tabular-nums shrink-0
              ${isAtLimit ? 'text-red-600' : isNearLimit ? 'text-amber-600' : 'text-tertiary'}
            `}
            aria-live="polite"
            aria-atomic="true"
          >
            {characterCount}/{MAX_LENGTH}
          </div>
        </div>
      </div>

      {isMobile && isKeyboardOpen && (
        <div className="h-20" aria-hidden="true" />
      )}
    </div>
  );
};
