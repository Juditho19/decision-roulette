import { useEffect, useRef } from 'react';
import { ActionButtons } from './components/ActionButtons';
import { CardDeck, getTickTimes } from './components/CardDeck';
import { FilterBar } from './components/FilterBar';
import { HistoryList } from './components/HistoryList';
import { SoundToggle } from './components/SoundToggle';
import { useRound } from './hooks/useRound';
import { useSound } from './hooks/useSound';

export const App = () => {
  const round = useRound();
  const sound = useSound();
  const { status, currentCard } = round;
  const { playFlip } = sound;

  // Play the flip when a shuffle ends, but not when a saved round is loaded.
  const previousStatus = useRef(status);
  useEffect(() => {
    if (previousStatus.current === 'shuffling' && status === 'revealed') {
      playFlip();
    }
    previousStatus.current = status;
  }, [status, playFlip]);

  const handleDeal = () => {
    sound.playShuffle(getTickTimes());
    round.deal();
  };

  const handleReroll = () => {
    sound.playShuffle(getTickTimes());
    round.reroll();
  };

  const handleAccept = () => {
    sound.playWin();
    round.accept();
  };

  return (
    <div className="min-h-dvh bg-zinc-950 bg-radial-[at_50%_30%] from-emerald-950 to-zinc-950 text-amber-50">
      <main className="mx-auto max-w-4xl px-4 pt-3 pb-8">
        <header className="mb-3 flex items-center justify-between gap-4 md:mb-10">
          <h1 className="font-serif text-2xl font-bold text-amber-300">
            Decision Roulette
          </h1>
          <SoundToggle muted={sound.muted} onToggle={sound.toggleMuted} />
        </header>

        <div className="grid gap-x-12 gap-y-4 md:grid-cols-2 md:grid-rows-[auto_1fr]">
          <FilterBar
            filters={round.filters}
            matchCount={round.matches.length}
            locked={status !== 'idle'}
            onChange={round.setFilters}
          />

          <section
            aria-label="Your card"
            className="space-y-4 md:col-start-1 md:row-span-2 md:row-start-1"
          >
            <CardDeck
              status={status}
              cards={round.matches}
              winner={currentCard}
              previousCard={round.rerollUsed ? round.firstCard : null}
              onShuffleEnd={round.reveal}
            />
            <ActionButtons
              status={status}
              canDeal={round.canDeal}
              canReroll={round.canReroll}
              rerollUsed={round.rerollUsed}
              onDeal={handleDeal}
              onReroll={handleReroll}
              onAccept={handleAccept}
              onNewRound={round.newRound}
            />
            <p aria-live="polite" className="sr-only">
              {status === 'revealed' && currentCard
                ? `Your card is ${currentCard.title}. ${currentCard.description}`
                : ''}
            </p>
          </section>

          <HistoryList entries={round.history} />
        </div>
      </main>
    </div>
  );
};
