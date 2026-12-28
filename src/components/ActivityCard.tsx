import type { Activity } from '../types';
import { ENERGY_LABELS, MODE_LABELS, TIME_LABELS } from './FilterBar';

const CardBack = () => (
  <div className="flex h-full items-center justify-center rounded-2xl border-4 border-amber-400 bg-red-950 p-2">
    <div className="flex h-full w-full items-center justify-center rounded-lg border border-amber-400/50 bg-[repeating-linear-gradient(45deg,transparent_0_10px,rgb(251_191_36/0.12)_10px_11px),repeating-linear-gradient(-45deg,transparent_0_10px,rgb(251_191_36/0.12)_10px_11px)]">
      <span className="flex size-20 items-center justify-center rounded-full border-2 border-amber-400 bg-red-950 text-4xl text-amber-400">
        ♠
      </span>
    </div>
  </div>
);

const CardFront = ({ activity }: { activity: Activity }) => (
  <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border-4 border-amber-400 bg-amber-50 p-4 text-center text-zinc-900">
    <span aria-hidden="true" className="text-6xl leading-none">
      {activity.icon}
    </span>
    <h2 className="font-serif text-2xl leading-tight font-bold">
      {activity.title}
    </h2>
    <p className="text-base leading-snug text-zinc-700">
      {activity.description}
    </p>
    <p className="text-sm font-medium text-red-800">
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
