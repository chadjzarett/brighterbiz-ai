'use client';

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowRight, ArrowUp, Square } from 'lucide-react';
import { MAX_MESSAGE_CHARS, TURN_LIMIT_MESSAGE } from '@/lib/chat-limits';
import { useChatActions } from './ChatActionsContext';

const MAX_TEXTAREA_HEIGHT = 160;

interface ChatComposerProps {
  isBusy: boolean;
  isReady: boolean;
  turnsLeft: number;
  onStop: () => void;
}

function TurnLimitNotice() {
  const { openConsultation } = useChatActions();

  return (
    <div className="flex flex-col gap-3" role="status">
      <p className="px-1 text-sm text-secondary">{TURN_LIMIT_MESSAGE}</p>
      <button type="button" onClick={() => openConsultation()} className="ink-pill">
        Request a free consult
        <span className="ink-pill-icon" aria-hidden="true">
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
}

export function ChatComposer({ isBusy, isReady, turnsLeft, onStop }: ChatComposerProps) {
  const { sendAction, canSend } = useChatActions();
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const trimmed = value.trim();
  const canSubmit = canSend && trimmed.length > 0;

  const resize = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  };

  const submit = () => {
    if (!canSubmit) return;
    sendAction(trimmed);
    setValue('');
    requestAnimationFrame(resize);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="shrink-0 z-30 pt-3 pb-4 sm:pb-6 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))] from-55% to-transparent">
      {turnsLeft <= 0 ? (
        <TurnLimitNotice />
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="chat-composer surface-card flex items-end gap-2 rounded-[1.75rem] py-1.5 pl-5 pr-1.5 transition-[border-color,box-shadow] duration-160">
            <label htmlFor="chat-composer" className="sr-only">
              Ask a follow-up question
            </label>
            <textarea
              id="chat-composer"
              ref={textareaRef}
              rows={1}
              value={value}
              maxLength={MAX_MESSAGE_CHARS}
              disabled={!isReady}
              onChange={(event) => {
                setValue(event.target.value);
                resize();
              }}
              onKeyDown={handleKeyDown}
              placeholder={isReady ? 'Ask a follow-up about your plan…' : 'Your plan is on the way…'}
              className="flex-1 resize-none bg-transparent py-2.5 text-[15px] text-primary placeholder:text-tertiary outline-none disabled:cursor-not-allowed"
            />
            {isBusy ? (
              <button
                type="button"
                onClick={onStop}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white cursor-pointer active:scale-[0.95] transition-transform duration-160 dark:bg-zinc-100 dark:text-zinc-950"
                aria-label="Stop generating"
              >
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSubmit}
                className={`flex size-11 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-160 active:scale-[0.95] disabled:cursor-not-allowed disabled:active:scale-100 ${
                  canSubmit
                    ? 'bg-zinc-950 text-white cursor-pointer dark:bg-zinc-100 dark:text-zinc-950'
                    : 'bg-tertiary text-tertiary'
                }`}
                aria-label="Send message"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {turnsLeft <= 3 && (
            <p className="text-xs text-tertiary mt-2 px-1" aria-live="polite">
              {turnsLeft === 1 ? '1 follow-up left in this session' : `${turnsLeft} follow-ups left in this session`}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
