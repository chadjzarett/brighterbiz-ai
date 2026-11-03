"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const Accordion = ({ className, children, ...props }: AccordionProps) => (
  <div className={cn("w-full border-t border-primary", className)} {...props}>
    {children}
  </div>
)

interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const AccordionItem = ({ className, children, ...props }: AccordionItemProps) => (
  <div className={cn("border-b border-primary", className)} {...props}>
    {children}
  </div>
)

interface AccordionTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
}

const AccordionTrigger = ({ className, children, isOpen, onToggle, ...props }: AccordionTriggerProps) => (
  <button
    type="button"
    onClick={onToggle}
    className={cn(
      "-mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-4 rounded-lg px-2 py-3.5 text-left cursor-pointer",
      "transition-colors duration-160",
      "active:bg-tertiary/60",
      "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-tertiary/50",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30",
      className
    )}
    aria-expanded={isOpen}
    {...props}
  >
    {children}
    <ChevronDown
      className={cn(
        "h-4 w-4 shrink-0 text-secondary transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        isOpen && "rotate-180"
      )}
    />
  </button>
)

interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  isOpen: boolean
  children: React.ReactNode
}

const AccordionContent = ({ className, children, isOpen }: AccordionContentProps) => (
  <div
    className="faq-panel"
    data-open={isOpen ? "true" : "false"}
    aria-hidden={!isOpen}
    inert={!isOpen ? true : undefined}
  >
    <div className="overflow-hidden min-h-0">
      <div className={cn("pb-3.5 text-[15px] leading-relaxed text-secondary max-w-prose", className)}>
        {children}
      </div>
    </div>
  </div>
)

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
