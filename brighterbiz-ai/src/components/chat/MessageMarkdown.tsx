'use client';

import { Streamdown, type Components } from 'streamdown';

const components: Components = {
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-3 last:mb-0 space-y-1.5 marker:text-tertiary">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 last:mb-0 space-y-1.5 marker:text-tertiary marker:font-medium">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  h1: ({ children }) => (
    <h2 className="font-display text-[1.35rem] font-semibold leading-snug tracking-[-0.025em] text-primary mt-2 mb-2 first:mt-0 sm:text-[1.5rem]">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-primary mt-5 mb-2 first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-primary mt-4 mb-1.5 first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => <h4 className="text-sm font-semibold text-primary mt-3 mb-1.5 first:mt-0">{children}</h4>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:opacity-80">
      {children}
    </a>
  ),
  blockquote: ({ children }) => <blockquote className="border-l-2 border-primary pl-4 text-secondary mb-3">{children}</blockquote>,
  hr: () => <hr className="border-primary my-4" />,
  inlineCode: ({ children }) => <code className="px-1 py-0.5 rounded bg-tertiary text-[0.9em]">{children}</code>,
};

export function MessageMarkdown({ text, isStreaming }: { text: string; isStreaming: boolean }) {
  return (
    <Streamdown
      className="text-[15px] text-primary leading-relaxed mb-4"
      components={components}
      isAnimating={isStreaming}
      controls={false}
      linkSafety={{ enabled: false }}
    >
      {text}
    </Streamdown>
  );
}
