import { EMPTY_SEARCH_SUMMARY } from '@/lib/search-copy';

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
    <div className="mb-4">
      <p className="text-[15px] text-primary leading-relaxed">{sentence}</p>
      {inPlace.length > 0 && (
        <p className="mt-2 text-sm text-secondary leading-relaxed">
          <span className="font-medium text-primary">Already in place. </span>
          {inPlace.join(' ')}
        </p>
      )}
      {gaps.length > 0 && (
        <p className="mt-1.5 text-sm text-secondary leading-relaxed">
          <span className="font-medium text-primary">Missing. </span>
          {gaps.join(' ')}
        </p>
      )}
      {found && sources.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
          {sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent underline decoration-current/40 underline-offset-2 hover:opacity-80"
              >
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
