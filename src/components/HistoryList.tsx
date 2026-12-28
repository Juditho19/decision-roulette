import type { HistoryEntry } from '../types';

const formatDate = (time: number): string =>
  new Date(time).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

export const HistoryList = ({ entries }: { entries: HistoryEntry[] }) => (
  <section aria-labelledby="history-title">
    <h2 id="history-title" className="font-serif text-lg text-amber-300">
      Recent picks
    </h2>
    {entries.length === 0 ? (
      <p className="mt-2 text-sm text-amber-100/70">
        Cards you accept will appear here.
      </p>
    ) : (
      <ol className="mt-2 divide-y divide-amber-100/10">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex justify-between gap-4 py-2 text-sm text-amber-50"
          >
            <span>{entry.activityTitle}</span>
            <time
              dateTime={new Date(entry.acceptedAt).toISOString()}
              className="shrink-0 text-amber-100/70"
            >
              {formatDate(entry.acceptedAt)}
            </time>
          </li>
        ))}
      </ol>
    )}
  </section>
);
