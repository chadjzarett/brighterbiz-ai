"use client"

import { ArrowUpRightIcon, GlobeIcon } from "lucide-react"

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

export type SourceLink = {
  url: string
  title?: string
}

function sourceLabel(source: SourceLink) {
  const title = source.title?.trim()
  if (title) return title
  try {
    return new URL(source.url).hostname
  } catch {
    return source.url
  }
}

function uniqueSources(sources: SourceLink[]) {
  return sources.filter(
    (source, index, all) =>
      all.findIndex((other) => other.url === source.url) === index
  )
}

export function Sources({ sources }: { sources: SourceLink[] }) {
  const unique = uniqueSources(sources)
  if (unique.length === 0) return null

  return (
    <Trace>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon className="text-accent" />
            </TraceIcon>
            <TraceTitle>Used {unique.length} sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {unique.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="block min-w-0 rounded-sm text-inherit no-underline outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <TraceLine>
                  <TraceTitle>
                    {sourceLabel(source)}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
