import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ActionButtons } from './components/ActionButtons';
import { CardDeck, getTickTimes } from './components/CardDeck';
import { FilterBar } from './components/FilterBar';
import { HistoryList } from './components/HistoryList';
import { IntroScreen } from './components/IntroScreen';
import { SoundToggle } from './components/SoundToggle';
import { useRound } from './hooks/useRound';
import { useSound } from './hooks/useSound';

type View = 'intro' | 'deck';

export const App = () => {
  const round = useRound();
  const sound = useSound();
  const { status, currentCard } = round;
  const { playFlip } = sound;

  // After a refresh, go straight back to a round that is still being decided.
  const [view, setView] = useState<View>(
    status === 'shuffling' || status === 'revealed' ? 'deck' : 'intro',
  );
  const viewRef = useRef<HTMLDivElement>(null);

  const goTo = (next: View) => {
    const update = () => {
      flushSync(() => setView(next));
      window.scrollTo(0, 0);
      // Move keyboard and screen reader focus to the new screen.
      viewRef.current?.focus({ preventScroll: true });
    };
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Older browsers switch instantly. The motion itself is in index.css.
    if (reducedMotion || !('startViewTransition' in document)) {
      update();
      return;
    }
    document.documentElement.dataset.view = next;
    document.startViewTransition(update);
  };

  // Play the flip when a shuffle ends, but not when a saved round is loaded.
  const previousStatus = useRef(status);
  useEffect(() => {
    if (previousStatus.current === 'shuffling' && status === 'revealed' && view === 'deck') {
      playFlip();
    }
    previousStatus.current = status;
  }, [status, view, playFlip]);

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

  if (view === 'intro') {
    return (
      <div
        ref={viewRef}
        tabIndex={-1}
        className="bg-espresso font-sans text-cream outline-none"
      >
        <IntroScreen onStart={() => goTo('deck')} />
      </div>
    );
  }

  return (
    <div
      ref={viewRef}
      tabIndex={-1}
      className="min-h-dvh bg-espresso font-sans text-cream outline-none"
    >
      <main className="mx-auto max-w-4xl px-4 pt-2 pb-10 md:pt-8">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          <button
            type="button"
            onClick={() => goTo('intro')}
            className="-ml-3 min-h-11 touch-manipulation justify-self-start rounded-full px-3 text-sm text-muted transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
          >
            <span aria-hidden="true">← </span>Intro
          </button>
          <h1 className="font-display font-bold">Decision Roulette</h1>
          <div className="justify-self-end">
            <SoundToggle muted={sound.muted} onToggle={sound.toggleMuted} />
          </div>
        </div>

        <div className="mt-3 grid gap-y-6 md:mt-12 md:grid-cols-[1fr_20rem] md:grid-rows-[auto_1fr] md:gap-x-16 md:gap-y-8">
          <FilterBar
            filters={round.filters}
            matchCount={round.matches.length}
            locked={status !== 'idle'}
            onChange={round.setFilters}
          />

          <section
            aria-label="Your card"
            className="space-y-6 pt-2 md:col-start-2 md:row-span-2 md:row-start-1"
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
