interface SoundToggleProps {
  muted: boolean;
  onToggle: () => void;
}

export const SoundToggle = ({ muted, onToggle }: SoundToggleProps) => (
  <button
    type="button"
    aria-label="Sound"
    aria-pressed={!muted}
    onClick={onToggle}
    className="-mr-3 min-h-11 touch-manipulation rounded-full px-3 text-sm text-muted transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
  >
    <span aria-hidden="true">{muted ? 'Sound off' : 'Sound on'}</span>
  </button>
);
