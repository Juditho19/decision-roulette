import { useCallback, useEffect } from 'react';
import { ACTIVITIES } from '../data/activities';
import type { Activity, Filters, HistoryEntry, Round } from '../types';
import { DEFAULT_FILTERS, drawCard, filterActivities } from '../utils/deck';
import { useLocalStorage } from './useLocalStorage';

/** How long the shuffle animation runs. */
export const SHUFFLE_MS = 2200;
/** Extra time before the fallback reveals the card without the animation. */
const FALLBACK_DELAY_MS = 500;
const HISTORY_LIMIT = 20;

const IDLE_ROUND: Round = {
  status: 'idle',
  filters: DEFAULT_FILTERS,
  firstCardId: null,
  currentCardId: null,
  rerollUsed: false,
};

const findActivity = (id: unknown): Activity | null =>
  ACTIVITIES.find((activity) => activity.id === id) ?? null;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isOneOf = (value: unknown, allowed: readonly string[]): boolean =>
  typeof value === 'string' && allowed.includes(value);

const isFilters = (value: unknown): value is Filters =>
  isObject(value) &&
  isOneOf(value.energy, ['any', 'low', 'medium', 'high']) &&
  isOneOf(value.time, ['any', 'under-1h', '1-3h', 'half-day-plus']) &&
  isOneOf(value.mode, ['any', 'solo', 'duo', 'group']) &&
  isOneOf(value.budget, ['any', 'free', 'cheap', 'treat']);

const isRound = (value: unknown): value is Round => {
  if (!isObject(value) || !isFilters(value.filters)) return false;
  if (typeof value.rerollUsed !== 'boolean') return false;
  if (value.status === 'idle') return true;
  // A round in progress is only usable if its cards are still in the deck.
  return (
    isOneOf(value.status, ['shuffling', 'revealed', 'accepted']) &&
    findActivity(value.firstCardId) !== null &&
    findActivity(value.currentCardId) !== null
  );
};

const isHistory = (value: unknown): value is HistoryEntry[] =>
  Array.isArray(value) &&
  value.every(
    (entry) =>
      isObject(entry) &&
      typeof entry.id === 'string' &&
      typeof entry.activityTitle === 'string' &&
      typeof entry.acceptedAt === 'number',
  );

/**
 * Round flow: idle -> shuffling -> revealed -> (one reroll) -> accepted -> idle.
 * The card is chosen and saved before the shuffle starts, so refreshing the
 * page can't change the result or give back a used reroll.
 */
export const useRound = () => {
  const [round, setRound] = useLocalStorage(
    'decision-roulette:round',
    IDLE_ROUND,
    isRound,
  );
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(
    'decision-roulette:history',
    [],
    isHistory,
  );

  const { status, filters, firstCardId, currentCardId, rerollUsed } = round;
  const matches = filterActivities(ACTIVITIES, filters);
  const currentCard = findActivity(currentCardId);

  const canDeal = status === 'idle' && matches.length > 0;
  const canReroll = status === 'revealed' && !rerollUsed && matches.length > 1;

  const setFilters = (next: Filters) => {
    if (status === 'idle') setRound({ ...round, filters: next });
  };

  const deal = () => {
    if (!canDeal) return;
    const card = drawCard(ACTIVITIES, filters);
    if (card === null) return;
    setRound({
      status: 'shuffling',
      filters,
      firstCardId: card.id,
      currentCardId: card.id,
      rerollUsed: false,
    });
  };

  const reroll = () => {
    if (!canReroll) return;
    const card = drawCard(ACTIVITIES, filters, firstCardId);
    if (card === null) return;
    setRound({
      ...round,
      status: 'shuffling',
      currentCardId: card.id,
      rerollUsed: true,
    });
  };

  /** Safe to call twice: it only does something during a shuffle. */
  const reveal = useCallback(() => {
    setRound((current) =>
      current.status === 'shuffling'
        ? { ...current, status: 'revealed' }
        : current,
    );
  }, [setRound]);

  const accept = () => {
    if (status !== 'revealed' || currentCard === null) return;
    const acceptedAt = Date.now();
    const entry: HistoryEntry = {
      id: `${acceptedAt}-${currentCard.id}`,
      activityTitle: currentCard.title,
      acceptedAt,
    };
    setRound({ ...round, status: 'accepted' });
    setHistory([entry, ...history].slice(0, HISTORY_LIMIT));
  };

  /** Only available after accepting. Keeps the filters for the next deal. */
  const newRound = () => {
    if (status === 'accepted') setRound({ ...IDLE_ROUND, filters });
  };

  // Reveals the card even if the animation never reports that it finished.
  useEffect(() => {
    if (status !== 'shuffling') return;
    const timer = setTimeout(reveal, SHUFFLE_MS + FALLBACK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status, currentCardId, reveal]);

  return {
    status,
    filters,
    matches,
    firstCard: findActivity(firstCardId),
    currentCard,
    rerollUsed,
    canDeal,
    canReroll,
    history,
    setFilters,
    deal,
    reroll,
    reveal,
    accept,
    newRound,
  };
};
