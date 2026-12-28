export type Energy = 'low' | 'medium' | 'high';
export type TimeNeeded = 'under-1h' | '1-3h' | 'half-day-plus';
export type Mode = 'solo' | 'duo' | 'group';

export interface Activity {
  id: string;
  title: string;
  description: string;
  /** A single emoji. */
  icon: string;
  energy: Energy;
  time: TimeNeeded;
  modes: readonly Mode[];
}

export interface Filters {
  energy: Energy | 'any';
  time: TimeNeeded | 'any';
  mode: Mode | 'any';
}

export type RoundStatus = 'idle' | 'shuffling' | 'revealed' | 'accepted';

export interface Round {
  status: RoundStatus;
  /** Filters in effect when the round was dealt. */
  filters: Filters;
  firstCardId: string | null;
  currentCardId: string | null;
  rerollUsed: boolean;
}

export interface HistoryEntry {
  id: string;
  /** Stored as text so past results survive edits to the deck. */
  activityTitle: string;
  /** Milliseconds since the Unix epoch. */
  acceptedAt: number;
}

export interface Settings {
  muted: boolean;
}
