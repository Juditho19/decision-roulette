import { useRef, type TouchEvent } from 'react';
import { ACTIVITIES } from '../data/activities';
import type { Activity } from '../types';

/** Every fourth card, which gives a mix of energy levels and lengths. */
const PREVIEW_CARDS = ACTIVITIES.filter((_, index) => index % 4 === 0);
const SWIPE_DISTANCE = 60;

const PreviewCard = ({ activity }: { activity: Activity }) => (
  <li className="mr-4 flex h-36 w-40 shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface px-3 text-center odd:-rotate-2 even:rotate-2">
    <span className="text-4xl leading-none">{activity.icon}</span>
    <span className="font-display leading-tight font-bold text-balance">
      {activity.title}
    </span>
  </li>
);

/** Decorative only. The row is repeated so the loop has no visible seam. */
const CardMarquee = () => (
  <div
    aria-hidden="true"
    className="group mask-fade-x mx-auto w-full max-w-5xl cursor-default overflow-hidden py-3 select-none"
  >
    <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
      {[0, 1].map((copy) => (
        <ul key={copy} className="flex shrink-0">
          {PREVIEW_CARDS.map((activity) => (
            <PreviewCard key={activity.id} activity={activity} />
          ))}
        </ul>
      ))}
    </div>
  </div>
);

export const IntroScreen = ({ onStart }: { onStart: () => void }) => {
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    // On short screens the page scrolls, so only count swipes from the bottom.
    const atBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2;
    swipeStart.current =
      touch && event.touches.length === 1 && atBottom
        ? { x: touch.clientX, y: touch.clientY }
        : null;
  };

  const handleTouchEnd = (event: TouchEvent) => {
    const start = swipeStart.current;
    const touch = event.changedTouches[0];
    swipeStart.current = null;
    if (!start || !touch) return;
    const up = start.y - touch.clientY;
    if (up > SWIPE_DISTANCE && up > Math.abs(start.x - touch.clientX)) {
      onStart();
    }
  };

  return (
    <main
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="flex min-h-svh flex-col items-center justify-center gap-6 overflow-x-hidden py-6 text-center sm:gap-9"
    >
      <header className="px-4">
        <p className="text-sm font-semibold text-terracotta">
          Decision Roulette
        </p>
        <h1 className="mx-auto mt-3 max-w-[13ch] font-display text-[clamp(2.25rem,11.5vw,4.5rem)] leading-[1.02] font-extrabold tracking-tight text-balance">
          Bored and overthinking what to do?
        </h1>
        <p className="mx-auto mt-4 max-w-[42ch] text-base leading-snug text-pretty text-muted sm:text-lg">
          Pick your energy, time, and vibe. Let the deck decide—one reroll, no
          endless scrolling.
        </p>
      </header>

      <CardMarquee />

      <div className="px-4">
        <button
          type="button"
          onClick={onStart}
          className="min-h-14 touch-manipulation rounded-full bg-terracotta px-10 font-display text-xl font-bold text-espresso transition-colors hover:bg-terracotta-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        >
          Deal me in
        </button>
        <p
          aria-hidden="true"
          className="mt-4 hidden flex-col items-center text-sm text-muted pointer-coarse:flex"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5 animate-nudge fill-none stroke-current stroke-2 motion-reduce:animate-none"
          >
            <path d="m6 15 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          or swipe up
        </p>
      </div>
    </main>
  );
};
