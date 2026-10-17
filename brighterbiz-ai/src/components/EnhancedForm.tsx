'use client';

import { useState, useEffect, useRef } from 'react';
import { AlertCircle, ArrowUp, Loader2 } from 'lucide-react';
import { useFormValidation } from '@/lib/hooks';

interface EnhancedFormProps {
  onSubmit: (data: string) => void | Promise<void>;
  placeholder?: string;
  className?: string;
}

const MIN_LENGTH = 10;
const MAX_LENGTH = 500;
const MAX_TEXTAREA_HEIGHT = 160;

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

  const resize = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && isValid && !isSubmitting) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const characterCount = inputValue.length;
  const isNearLimit = characterCount > MAX_LENGTH * 0.9;
  const isAtLimit = characterCount >= MAX_LENGTH;

  return (
    <div ref={formRef} className={`w-full max-w-3xl mx-auto ${className}`}>
      <div className="space-y-2">
        <label htmlFor="business-input" className="sr-only">
          Describe your business
        </label>

        <div
          className={`
            hero-form-card surface-card rounded-[28px] overflow-hidden
            flex items-end gap-2
            pl-4 pr-2 py-2
            transition-[border-color,box-shadow] duration-200
            ${errors.business ? 'border-red-500' : ''}
          `}
        >
          <textarea
            ref={textareaRef}
            id="business-input"
            value={inputValue}
            onChange={(e) => {
              handleInputChange(e);
              resize();
            }}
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
            rows={1}
            disabled={isSubmitting}
            aria-invalid={!!errors.business}
            aria-describedby={errors.business ? "business-error" : "business-hint"}
            className="
              flex-1 resize-none bg-transparent
              min-h-[44px] max-h-40 rounded-[20px]
              border-0 shadow-none outline-none
              py-2.5 text-[15px] leading-6 text-primary
              placeholder:text-tertiary
              focus:border-0 focus:shadow-none focus:outline-none
              focus-visible:border-0 focus-visible:shadow-none focus-visible:outline-none
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="
              mb-0.5 w-9 h-9 rounded-full shrink-0
              bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950
              flex items-center justify-center
              cursor-pointer
              transition-[transform,opacity] duration-160
              active:scale-[0.95]
              disabled:opacity-25 disabled:cursor-not-allowed disabled:active:scale-100
            "
            title="See my plan"
            aria-label={isSubmitting ? 'Opening your plan' : 'See my plan'}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 px-2 min-h-5">
          {!errors.business ? (
            <p id="business-hint" className="text-xs text-tertiary">
              Describe your business in one or two sentences.  The press enter to continue.
            </p>
          ) : (
            <p
              id="business-error"
              role="alert"
              className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              {errors.business}
            </p>
          )}
          {characterCount > 0 && (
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
          )}
        </div>
      </div>

      {isMobile && isKeyboardOpen && (
        <div className="h-20" aria-hidden="true" />
      )}
    </div>
  );
};
