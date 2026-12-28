import type { HistoryEntry } from '../types';

const formatDate = (time: number): string =>
  new Date(time).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

export const HistoryList = ({ entries }: { entries: HistoryEntry[] }) => (
  <section aria-labelledby="history-title">
    <h2 id="history-title" className="text-sm font-medium text-muted">
      Recent picks
    </h2>
    {entries.length === 0 ? (
      <p className="mt-1 text-sm text-muted">
        Cards you accept will appear here.
      </p>
    ) : (
      <ol className="mt-1">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex justify-between gap-4 py-1 text-sm text-cream/75"
          >
            <span>{entry.activityTitle}</span>
            <time
              dateTime={new Date(entry.acceptedAt).toISOString()}
              className="shrink-0 text-muted"
            >
              {formatDate(entry.acceptedAt)}
            </time>
          </li>
        ))}
      </ol>
    )}
  </section>
);
