import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

const load = <T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return initialValue;
    const value: unknown = JSON.parse(stored);
    return isValid(value) ? value : initialValue;
  } catch {
    // Storage is blocked or the saved value is corrupt.
    return initialValue;
  }
};

/**
 * Like useState, but the value is saved in the browser.
 * Saved data that fails `isValid` is ignored, so old or edited data can't
 * break the app. If storage is unavailable, it works for this visit only.
 */
export const useLocalStorage = <T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState(() => load(key, initialValue, isValid));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is blocked or full. The app still works without it.
    }
  }, [key, value]);

  return [value, setValue];
};
