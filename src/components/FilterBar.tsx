import type { Budget, Energy, Filters, Mode, TimeNeeded } from '../types';

export const ENERGY_LABELS: Record<Energy, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const TIME_LABELS: Record<TimeNeeded, string> = {
  'under-1h': 'Under 1h',
  '1-3h': '1–3h',
  'half-day-plus': 'Half day+',
};

export const MODE_LABELS: Record<Mode, string> = {
  solo: 'Solo',
  duo: 'Duo',
  group: 'Group',
};

const BUDGET_LABELS: Record<Budget, string> = {
  free: 'Free',
  cheap: 'Cheap',
  treat: 'Treat',
};

interface FilterGroupProps<T extends string> {
  name: string;
  labels: Record<T, string>;
  value: T | 'any';
  locked: boolean;
  onChange: (value: T | 'any') => void;
}

const FilterGroup = <T extends string>({
  name,
  labels,
  value,
  locked,
  onChange,
}: FilterGroupProps<T>) => (
  <div role="group" aria-label={name} className="flex items-center gap-2">
    <span className="w-12 shrink-0 text-sm text-muted">{name}</span>
    <div className="grid flex-1 grid-cols-3 gap-1 sm:gap-1.5">
      {(Object.keys(labels) as T[]).map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            disabled={locked}
            onClick={() => onChange(selected ? 'any' : option)}
            className={`min-h-9 touch-manipulation rounded-full border text-sm sm:min-h-10 whitespace-nowrap font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream disabled:cursor-not-allowed ${
              selected
                ? 'border-terracotta bg-terracotta font-semibold text-espresso disabled:opacity-70'
                : 'border-line bg-espresso text-cream enabled:hover:border-muted disabled:opacity-40'
            }`}
          >
            {labels[option]}
          </button>
        );
      })}
    </div>
  </div>
);

interface FilterBarProps {
  filters: Filters;
  matchCount: number;
  locked: boolean;
  onChange: (filters: Filters) => void;
}

export const FilterBar = ({
  filters,
  matchCount,
  locked,
  onChange,
}: FilterBarProps) => (
  <section
    aria-label="Filters"
    className="space-y-1.5 rounded-2xl border border-line bg-surface p-3 sm:space-y-2"
  >
    <FilterGroup
      name="Energy"
      labels={ENERGY_LABELS}
      value={filters.energy}
      locked={locked}
      onChange={(energy) => onChange({ ...filters, energy })}
    />
    <FilterGroup
      name="Time"
      labels={TIME_LABELS}
      value={filters.time}
      locked={locked}
      onChange={(time) => onChange({ ...filters, time })}
    />
    <FilterGroup
      name="Mode"
      labels={MODE_LABELS}
      value={filters.mode}
      locked={locked}
      onChange={(mode) => onChange({ ...filters, mode })}
    />
    <FilterGroup
      name="Budget"
      labels={BUDGET_LABELS}
      value={filters.budget}
      locked={locked}
      onChange={(budget) => onChange({ ...filters, budget })}
    />
    <p aria-live="polite" className="text-right text-xs text-muted">
      {locked
        ? 'Filters are locked until the next round'
        : `${matchCount} ${matchCount === 1 ? 'card matches' : 'cards match'}`}
    </p>
  </section>
);
