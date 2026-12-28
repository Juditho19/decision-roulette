import type { Activity, Budget, Filters } from '../types';

/** Returns a number from 0 (inclusive) to 1 (exclusive), like Math.random. */
export type RandomFn = () => number;

export const DEFAULT_FILTERS: Filters = {
  energy: 'any',
  time: 'any',
  mode: 'any',
  budget: 'any',
};

const BUDGET_RANK: Record<Budget, number> = { free: 0, cheap: 1, treat: 2 };

/** Budget is a ceiling, so cheaper activities always fit too. */
const fitsBudget = (cost: Budget, limit: Filters['budget']): boolean =>
  limit === 'any' || BUDGET_RANK[cost] <= BUDGET_RANK[limit];

export const matchesFilters = (activity: Activity, filters: Filters): boolean =>
  (filters.energy === 'any' || activity.energy === filters.energy) &&
  (filters.time === 'any' || activity.time === filters.time) &&
  (filters.mode === 'any' || activity.modes.includes(filters.mode)) &&
  fitsBudget(activity.budget, filters.budget);

export const filterActivities = (
  deck: readonly Activity[],
  filters: Filters,
): Activity[] => deck.filter((activity) => matchesFilters(activity, filters));

/** Picks one item with equal odds, or null if the list is empty. */
export const pickRandom = <T>(
  items: readonly T[],
  random: RandomFn = Math.random,
): T | null => items[Math.floor(random() * items.length)] ?? null;

/**
 * Draws a card that matches the filters.
 * For a reroll, pass the first card's id as `excludeId` so it can't come back.
 * Returns null when no card is available.
 */
export const drawCard = (
  deck: readonly Activity[],
  filters: Filters,
  excludeId: string | null = null,
  random: RandomFn = Math.random,
): Activity | null =>
  pickRandom(
    filterActivities(deck, filters).filter(({ id }) => id !== excludeId),
    random,
  );

/**
 * Builds the cards shown during the shuffle, in order, ending on the winner.
 * The winner is already decided; the other cards are only for show.
 *
 * Works backwards from the winner so the same card never appears twice in a
 * row. If there are no other cards to show, the result is just the winner.
 */
export const buildShuffleSequence = (
  cards: readonly Activity[],
  winner: Activity,
  length: number,
  random: RandomFn = Math.random,
): Activity[] => {
  const reversed: Activity[] = [winner];
  let next = winner;

  while (reversed.length < length) {
    const nextId = next.id;
    const card = pickRandom(
      cards.filter(({ id }) => id !== nextId),
      random,
    );
    if (card === null) break;
    reversed.push(card);
    next = card;
  }

  return reversed.reverse();
};
