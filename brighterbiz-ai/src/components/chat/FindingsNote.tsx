'use client';

import { EMPTY_SEARCH_SUMMARY } from '@/lib/search-copy';
import { Sources } from './Sources';

export interface FindingSource {
  title: string;
  url: string;
}

interface FindingsNoteProps {
  summary?: string;
  has?: Array<string | undefined>;
  missing?: Array<string | undefined>;
  found: boolean;
  sources: FindingSource[];
}

function lines(items: Array<string | undefined> | undefined) {
  return (items ?? []).flatMap((item) => {
    const text = item?.trim();
    return text ? [text] : [];
  });
}

export function FindingsNote({ summary, has, missing, found, sources }: FindingsNoteProps) {
  const inPlace = found ? lines(has) : [];
  const gaps = lines(missing);
  const sentence = found ? summary?.trim() : EMPTY_SEARCH_SUMMARY;
  if (!sentence) return null;

  return (
    <div className="mb-6">
      <p className="text-[15px] text-primary leading-relaxed">{sentence}</p>
      {inPlace.length > 0 && (
        <p className="mt-2 text-[15px] text-secondary leading-relaxed">
          <span className="font-medium text-primary">Already in place. </span>
          {inPlace.join(' ')}
        </p>
      )}
      {gaps.length > 0 && (
        <p className="mt-1.5 text-[15px] text-secondary leading-relaxed">
          <span className="font-medium text-primary">Missing. </span>
          {gaps.join(' ')}
        </p>
      )}
      {found && sources.length > 0 && (
        <div className="mt-3">
          <Sources sources={sources} />
        </div>
      )}
    </div>
  );
}
