import 'server-only';

import { generateText, isStepCount } from 'ai';
import { openai } from '@ai-sdk/openai';

/**
 * Hosted web search runs on a Responses model that supports it.
 * The main chat model stays gpt-6-luna and only sees this source list.
 */
const SEARCH_MODEL = 'gpt-4.1-mini';
const MAX_SOURCES = 5;
const MAX_SNIPPET = 220;

export type BusinessSource = {
  title: string;
  url: string;
  snippet: string;
};

export type BusinessSearchResult = {
  found: boolean;
  sources: BusinessSource[];
};

type UrlSource = { title?: string; url: string };

export async function searchBusiness(query: string, city?: string): Promise<BusinessSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) return { found: false, sources: [] };

  try {
    const result = await generateText({
      model: openai(SEARCH_MODEL),
      tools: {
        web_search: openai.tools.webSearch({
          searchContextSize: 'medium',
          externalWebAccess: true,
          userLocation: city?.trim()
            ? { type: 'approximate', city: city.trim() }
            : undefined,
        }),
      },
      prepareStep: ({ stepNumber }) =>
        stepNumber === 0 ? { toolChoice: 'required' } : { toolChoice: 'none' },
      stopWhen: isStepCount(2),
      maxOutputTokens: 700,
      prompt: `Search once for this local business and report only pages the search actually returned.
Query: ${trimmed}

Reply with only a JSON object:
{"sources":[{"title":"page title","url":"https://...","snippet":"one sentence from that page"}]}

Rules:
- At most ${MAX_SOURCES} sources, and only ones about this business: its website, a Google or map listing, reviews, or a public social profile.
- Every url must come from the search. Do not invent a website, review count, rating, or address.
- If nothing relevant turns up, return {"sources":[]}.`,
    });

    const claimed = parseClaimedSources(result.text);
    const explicitEmpty = /"sources"\s*:\s*\[\s*\]/.test(result.text);
    const sources = explicitEmpty
      ? []
      : mergeSources(collectUrls(result), claimed);
    return { found: sources.length > 0, sources };
  } catch (error) {
    console.error('Business search failed:', error);
    return { found: false, sources: [] };
  }
}

function collectUrls(result: {
  sources: ReadonlyArray<{ sourceType: string; url?: string; title?: string }>;
  steps: ReadonlyArray<{
    content: ReadonlyArray<{ type: string; sourceType?: string; url?: string; title?: string }>;
    toolResults: ReadonlyArray<{ output: unknown }>;
  }>;
}): UrlSource[] {
  const found: UrlSource[] = [];

  for (const source of result.sources) {
    if (source.sourceType === 'url' && source.url) {
      found.push({ url: source.url, title: source.title });
    }
  }

  for (const step of result.steps) {
    for (const part of step.content) {
      if (part.type === 'source' && part.sourceType === 'url' && part.url) {
        found.push({ url: part.url, title: part.title });
      }
    }
    for (const toolResult of step.toolResults) {
      const output = toolResult.output as { sources?: Array<{ type?: string; url?: string }> } | undefined;
      for (const source of output?.sources ?? []) {
        if (source.type === 'url' && source.url) found.push({ url: source.url });
      }
    }
  }

  return found;
}

function parseClaimedSources(text: string): BusinessSource[] {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[0]) as { sources?: unknown };
    if (!Array.isArray(parsed.sources)) return [];
    return parsed.sources.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const source = item as { title?: unknown; url?: unknown; snippet?: unknown };
      if (typeof source.url !== 'string' || typeof source.snippet !== 'string') return [];
      return [{
        title: typeof source.title === 'string' ? source.title : '',
        url: source.url,
        snippet: source.snippet,
      }];
    });
  } catch {
    return [];
  }
}

export function mergeSources(grounded: UrlSource[], claimed: BusinessSource[]): BusinessSource[] {
  const claimedByUrl = new Map(
    claimed.flatMap((source) => {
      const key = urlKey(source.url);
      return key ? [[key, source] as const] : [];
    })
  );
  const seen = new Set<string>();
  const sources: BusinessSource[] = [];
  const requireClaim = claimed.length > 0;

  for (const source of grounded) {
    const key = urlKey(source.url);
    if (!key || seen.has(key)) continue;
    const claim = claimedByUrl.get(key);
    if (requireClaim && !claim) continue;
    seen.add(key);
    const title = (claim?.title || source.title || hostname(source.url)).trim();
    const snippet = (claim?.snippet ?? '').replace(/\s+/g, ' ').trim();
    sources.push({
      title: title.slice(0, 80) || hostname(source.url),
      url: source.url,
      snippet: (snippet || 'Public page found in the lookup.').slice(0, MAX_SNIPPET),
    });
    if (sources.length >= MAX_SOURCES) break;
  }

  return sources;
}

function urlKey(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/$/, '')}`;
  } catch {
    return '';
  }
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
