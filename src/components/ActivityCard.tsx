import type { Activity } from '../types';
import { ENERGY_LABELS, MODE_LABELS, TIME_LABELS } from './FilterBar';

const CardBack = () => (
  <div className="flex h-full rounded-3xl border border-line bg-surface p-3">
    <div className="flex flex-1 items-center justify-center rounded-2xl border border-line bg-[radial-gradient(var(--color-line)_1.5px,transparent_1.5px)] bg-size-[18px_18px] bg-center">
      <span className="flex size-24 items-center justify-center rounded-full bg-surface font-display text-7xl font-extrabold text-terracotta">
        ?
      </span>
    </div>
  </div>
);

const CardFront = ({ activity }: { activity: Activity }) => (
  <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-line bg-surface px-6 py-5 text-center">
    <span
      aria-hidden="true"
      className="flex size-20 shrink-0 items-center justify-center rounded-full bg-espresso text-4xl leading-none"
    >
      {activity.icon}
    </span>
    <h2 className="mt-4 font-display text-2xl leading-tight font-bold text-balance text-cream">
      {activity.title}
    </h2>
    <p className="mt-2 text-base leading-snug text-pretty text-cream/80">
      {activity.description}
    </p>
    <p className="mt-4 text-sm leading-normal text-muted">
      {ENERGY_LABELS[activity.energy]} energy · {TIME_LABELS[activity.time]}
      <br />
      {activity.modes.map((mode) => MODE_LABELS[mode]).join(', ')}
    </p>
  </div>
);

interface ActivityCardProps {
  /** Null shows a face-down card with nothing on the other side. */
  activity: Activity | null;
  faceUp: boolean;
}

/** A single card. It flips over to reveal, and turns face down instantly. */
export const ActivityCard = ({ activity, faceUp }: ActivityCardProps) => (
  <div className="h-full perspective-[1000px]">
    <div
      className={`relative h-full transform-3d ${
        faceUp
          ? 'transition-transform duration-500 motion-reduce:transition-none'
          : 'rotate-y-180'
      }`}
    >
      <div aria-hidden={!faceUp} className="absolute inset-0 backface-hidden">
        {activity && <CardFront activity={activity} />}
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 rotate-y-180 backface-hidden"
      >
        <CardBack />
      </div>
    </div>
  </div>
);

/** A lightweight, non-flipping card for the moving shuffle. */
export const ShuffleCard = ({ activity }: { activity: Activity | null }) =>
  activity ? <CardFront activity={activity} /> : <CardBack />;
