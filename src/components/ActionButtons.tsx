import type { MouseEvent } from 'react';
import type { RoundStatus } from '../types';

interface ActionButtonsProps {
  status: RoundStatus;
  canDeal: boolean;
  canReroll: boolean;
  rerollUsed: boolean;
  onDeal: () => void;
  onReroll: () => void;
  onAccept: () => void;
  onNewRound: () => void;
}

const PRIMARY_LABELS: Record<RoundStatus, string> = {
  idle: 'Deal',
  shuffling: 'Shuffling…',
  revealed: 'Accept',
  accepted: 'New round',
};

const BUTTON =
  'min-h-12 flex-1 touch-manipulation rounded-xl px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:opacity-50';

const getMessage = ({
  status,
  canDeal,
  canReroll,
  rerollUsed,
}: ActionButtonsProps): string => {
  if (status === 'idle') {
    return canDeal ? '' : 'No cards match. Clear a filter to deal.';
  }
  if (status === 'accepted') return 'It’s settled. Have fun!';
  if (status === 'shuffling') return '';
  if (rerollUsed) return 'Reroll used. This card is final.';
  return canReroll
    ? 'You can reroll once, but you can’t go back.'
    : 'This is the only card that matches, so there’s no reroll.';
};

export const ActionButtons = (props: ActionButtonsProps) => {
  const { status, canDeal, canReroll, rerollUsed } = props;
  const primaryBlocked =
    status === 'shuffling' || (status === 'idle' && !canDeal);

  const handlePrimary = (event: MouseEvent) => {
    if (primaryBlocked) return;
    if (status === 'idle') props.onDeal();
    if (status === 'revealed') props.onAccept();
    // Ignore the second half of a double-click on Accept.
    if (status === 'accepted' && event.detail < 2) props.onNewRound();
  };

  return (
    <div className="mx-auto w-full max-w-72 space-y-2">
      <div className="flex gap-2">
        {/* One button for every step, so keyboard focus is never lost. */}
        <button
          type="button"
          aria-disabled={primaryBlocked}
          onClick={handlePrimary}
          className={`${BUTTON} bg-amber-400 text-zinc-950 not-aria-disabled:hover:bg-amber-300`}
        >
          {PRIMARY_LABELS[status]}
        </button>
        {status === 'revealed' && !rerollUsed && (
          <button
            type="button"
            disabled={!canReroll}
            onClick={props.onReroll}
            className={`${BUTTON} border border-red-400/60 bg-red-900 text-amber-50 enabled:hover:bg-red-800`}
          >
            Reroll
          </button>
        )}
      </div>
      <p className="min-h-10 text-center text-sm text-amber-100/80">
        {getMessage(props)}
      </p>
    </div>
  );
};
