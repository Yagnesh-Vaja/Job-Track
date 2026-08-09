import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Day 32 — custom hooks.
 *
 * A custom hook is a function whose name starts with "use" and which calls
 * other hooks. That's the whole definition. It isn't a React feature so much
 * as a naming convention that lets you EXTRACT stateful logic and reuse it,
 * the same way you'd extract a normal function to avoid repeating yourself.
 */

/* ------------------------------------------------------------------ *
 * Plain (non-hook) helpers — safe to call anywhere, including inside
 * a useReducer lazy initialiser, where hooks are not allowed.
 * ------------------------------------------------------------------ */

/** Read + JSON.parse a key. Returns `fallback` if missing or corrupt. */
export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    // getItem returns null when the key has never been set.
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    // Two real failure modes, both worth surviving:
    //   1. Someone hand-edited the value into invalid JSON.
    //   2. localStorage is blocked entirely (Safari private mode, some
    //      corporate policies) and even reading it throws.
    // Falling back beats crashing the whole app over a cache.
    return fallback;
  }
}

/** JSON.stringify + write a key. Swallows quota/permission errors. */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage disabled. The app still works in memory,
    // it just won't survive a refresh — degrade, don't die.
  }
}

/* ------------------------------------------------------------------ *
 * The hook itself
 * ------------------------------------------------------------------ */

/**
 * Like useState, but the value is mirrored into localStorage.
 *
 *   const [theme, setTheme] = useLocalStorage("jobtrack.theme", "light");
 *
 * Returns the exact same [value, setValue] tuple useState does — including
 * support for the updater form, setTheme(t => ...) — so it's a drop-in swap.
 */
export function useLocalStorage(key, initialValue) {
  // Lazy initial state: passing a FUNCTION to useState means React calls it
  // only on the first render. Passing readStorage(...) directly would re-read
  // localStorage on every single render and throw the result away.
  const [value, setValue] = useState(() => readStorage(key, initialValue));

  // Keep the latest key in a ref so the writing effect below doesn't need
  // `key` in its dependency array (and doesn't re-run if the caller passes
  // a new-but-equal string).
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  // Persist whenever the value changes. Runs after the render is painted,
  // so it never blocks the UI.
  useEffect(() => {
    writeStorage(keyRef.current, value);
  }, [value]);

  // useCallback keeps this function reference stable across renders, so
  // components that receive it as a prop (and are wrapped in memo) don't
  // re-render for no reason. Setting state via the updater form means we
  // never need `value` as a dependency.
  const set = useCallback((next) => {
    setValue((prev) => (typeof next === "function" ? next(prev) : next));
  }, []);

  return [value, set];
}

export default useLocalStorage;
