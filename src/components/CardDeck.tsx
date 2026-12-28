import { useLayoutEffect, useMemo, useRef } from 'react';
import { SHUFFLE_MS } from '../hooks/useRound';
import type { Activity, RoundStatus } from '../types';
import { buildShuffleSequence } from '../utils/deck';
import { ActivityCard, ShuffleCard } from './ActivityCard';

/** Cards that pass by in one shuffle, including the winner. */
const SHUFFLE_CARDS = 14;
const REDUCED_MOTION_MS = 200;

/**
 * This curve is exactly 1 - (1 - t)^2, which lets us work out when each card
 * passes and keep the ticks in time with the animation.
 */
const EASE_OUT = 'cubic-bezier(0.3333, 0.6667, 0.6667, 1)';

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** When each card passes the halfway point, in milliseconds. */
export const getTickTimes = (): number[] =>
  prefersReducedMotion()
    ? []
    : Array.from(
        { length: SHUFFLE_CARDS },
        (_, index) =>
          SHUFFLE_MS * (1 - Math.sqrt(1 - (index + 0.5) / SHUFFLE_CARDS)),
      );

interface CardDeckProps {
  status: RoundStatus;
  /** The cards that match the filters, shown while shuffling. */
  cards: readonly Activity[];
  winner: Activity | null;
  /** The card being replaced in a reroll, or null on the first deal. */
  previousCard: Activity | null;
  onShuffleEnd: () => void;
}

export const CardDeck = ({
  status,
  cards,
  winner,
  previousCard,
  onShuffleEnd,
}: CardDeckProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const shuffling = status === 'shuffling';

  // The winner sits at the top of the strip and the other cards hang below.
  // The strip starts pulled up, then drops until the winner is in view.
  const passingCards = useMemo(
    () =>
      shuffling && winner && !prefersReducedMotion()
        ? buildShuffleSequence(cards, winner, SHUFFLE_CARDS)
            .slice(0, -1)
            .reverse()
        : [],
    // Keep one sequence for the whole shuffle, even if the parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shuffling, winner?.id],
  );

  // One transform on one element runs on the GPU, so the shuffle stays smooth
  // on phones and React doesn't render anything while it plays.
  useLayoutEffect(() => {
    if (!shuffling || !frameRef.current || !stripRef.current) return;

    const animation = prefersReducedMotion()
      ? frameRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: REDUCED_MOTION_MS,
        })
      : stripRef.current.animate(
          [
            {
              transform: `translate3d(0, ${-100 * (passingCards.length + 1)}%, 0)`,
            },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: SHUFFLE_MS, easing: EASE_OUT },
        );

    animation.onfinish = onShuffleEnd;
    return () => animation.cancel();
  }, [shuffling, passingCards, onShuffleEnd]);

  return (
    <div className="relative mx-auto h-80 w-full max-w-72">
      {/* Two still cards behind the top one, so it reads as a deck. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rotate-3 rounded-3xl border border-line/60 bg-surface/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -rotate-2 rounded-3xl border border-line/80 bg-surface/50"
      />
      <div
        ref={frameRef}
        className="relative h-full overflow-hidden rounded-3xl bg-espresso shadow-[0_10px_28px_-6px_rgb(0_0_0/0.65)] contain-strict"
      >
        <div
          ref={stripRef}
          className={`h-full ${shuffling ? 'will-change-transform' : ''}`}
        >
          <div className="h-full">
            <ActivityCard
              activity={winner}
              faceUp={status === 'revealed' || status === 'accepted'}
            />
          </div>
          {shuffling && !prefersReducedMotion() && (
            <div aria-hidden="true" className="h-full">
              {[...passingCards, previousCard].map((card, index) => (
                <div key={index} className="h-full pt-2">
                  <ShuffleCard activity={card} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
