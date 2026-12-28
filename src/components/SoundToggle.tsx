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
    className="min-h-11 touch-manipulation rounded-lg border border-amber-100/20 bg-black/30 px-3 text-sm text-amber-50 hover:border-amber-400/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
  >
    <span aria-hidden="true">{muted ? '🔇 Off' : '🔊 On'}</span>
  </button>
);
