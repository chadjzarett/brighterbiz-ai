"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Trace: a compact, vertical list of "steps" an assistant took
 * (reasoning, tool calls, searches). Each step is a `TraceLine`; steps with
 * detail can be wrapped in a `TraceCollapsible`.
 */
function Trace({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="trace"
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...props}
    />
  )
}

type TraceLineProps = React.ComponentProps<"div"> & {
  status?: "running" | "done" | "error"
}

function TraceLine({ className, status, children, ...props }: TraceLineProps) {
  return (
    <div
      data-slot="trace-line"
      data-status={status}
      className={cn(
        "group/trace-line flex min-w-0 items-center gap-1.5 text-muted-foreground",
        "data-[status=error]:text-destructive",
        status === "running" && "text-shimmer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function TraceTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-title"
      className={cn("min-w-0 truncate text-sm font-medium", className)}
      {...props}
    />
  )
}

function TraceIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-icon"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center text-current [&_svg]:size-3.5",
        className
      )}
      {...props}
    />
  )
}

function TraceCollapsible({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="trace-collapsible"
      className={cn("group/trace-collapsible flex min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="trace-collapsible-trigger"
      className={cn(
        "group/trace-trigger flex w-fit max-w-full cursor-pointer items-center gap-1 rounded-sm text-left outline-none",
        "transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/trace-trigger:rotate-90 motion-reduce:transition-none"
      />
    </CollapsiblePrimitive.Trigger>
  )
}

function TraceCollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content
      data-slot="trace-collapsible-content"
      className={cn(
        "overflow-hidden text-sm leading-relaxed text-muted-foreground",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        "mt-1.5 border-l border-border pl-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Trace,
  TraceLine,
  TraceTitle,
  TraceIcon,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
}
