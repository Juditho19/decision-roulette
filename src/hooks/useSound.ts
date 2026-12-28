import { useCallback, useEffect, useRef } from 'react';
import type { Settings } from '../types';
import { useLocalStorage } from './useLocalStorage';

const VOLUME = 0.5;

const isSettings = (value: unknown): value is Settings =>
  typeof value === 'object' &&
  value !== null &&
  'muted' in value &&
  typeof value.muted === 'boolean';

interface Tone {
  type: OscillatorType;
  from: number;
  to: number;
  /** Seconds from now. */
  delay: number;
  /** Seconds. */
  duration: number;
  volume: number;
}

const playTone = (context: AudioContext, output: AudioNode, tone: Tone) => {
  const start = context.currentTime + tone.delay;
  const end = start + tone.duration;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.type = tone.type;
  oscillator.frequency.setValueAtTime(tone.from, start);
  oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);
  envelope.gain.setValueAtTime(tone.volume, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(envelope).connect(output);
  oscillator.start(start);
  oscillator.stop(end);
};

/**
 * Sound effects generated in the browser, with no audio files.
 * If audio is blocked or unsupported, every function silently does nothing.
 */
export const useSound = () => {
  const [settings, setSettings] = useLocalStorage<Settings>(
    'decision-roulette:settings',
    { muted: false },
    isSettings,
  );
  const { muted } = settings;
  const audio = useRef<{ context: AudioContext; output: GainNode } | null>(null);

  useEffect(() => {
    if (audio.current) audio.current.output.gain.value = muted ? 0 : VOLUME;
  }, [muted]);

  useEffect(
    () => () => {
      void audio.current?.context.close();
      audio.current = null;
    },
    [],
  );

  /**
   * Starts audio if needed, then plays the tones. Browsers only allow this
   * after a tap or key press, so call it from an event handler.
   */
  const playFromTap = (tones: readonly Tone[]) => {
    const requestedAt = performance.now();
    try {
      if (audio.current === null) {
        const context = new AudioContext();
        const output = context.createGain();
        output.gain.value = muted ? 0 : VOLUME;
        output.connect(context.destination);
        audio.current = { context, output };
      }
      const { context, output } = audio.current;
      context
        .resume()
        .then(() => {
          // Audio can take a moment to start. If it was slow, skip the tones
          // already missed so the rest stay in time with the animation.
          const elapsed = (performance.now() - requestedAt) / 1000;
          const late = elapsed > 0.05 ? elapsed : 0;
          for (const tone of tones) {
            if (tone.delay < late) continue;
            playTone(context, output, { ...tone, delay: tone.delay - late });
          }
        })
        .catch(() => {});
    } catch {
      // Audio isn't supported here.
    }
  };

  /** `tickTimes` are in milliseconds. */
  const playShuffle = (tickTimes: readonly number[]) =>
    playFromTap(
      tickTimes.map((time) => ({
        type: 'square',
        from: 1100,
        to: 500,
        delay: time / 1000,
        duration: 0.03,
        volume: 0.12,
      })),
    );

  const playWin = () =>
    playFromTap(
      [523.25, 659.25, 783.99, 1046.5].map((note, index) => ({
        type: 'triangle',
        from: note,
        to: note,
        delay: index * 0.09,
        duration: 0.45,
        volume: 0.3,
      })),
    );

  /** Plays without a tap, so it stays silent unless audio already started. */
  const playFlip = useCallback(() => {
    const current = audio.current;
    if (current?.context.state !== 'running') return;
    playTone(current.context, current.output, {
      type: 'triangle',
      from: 260,
      to: 900,
      delay: 0,
      duration: 0.14,
      volume: 0.35,
    });
  }, []);

  const toggleMuted = () => setSettings({ muted: !muted });

  return { muted, toggleMuted, playShuffle, playFlip, playWin };
};
