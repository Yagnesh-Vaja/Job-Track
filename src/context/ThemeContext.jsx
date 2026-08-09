import { createContext, useContext, useEffect, useMemo, useCallback } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { STORAGE_KEYS } from "../constants";

/**
 * Days 26–27 — Context API.
 *
 * The problem Context solves is PROP DRILLING: without it, `theme` would have
 * to be passed App -> Dashboard -> Navbar -> ToggleButton, with the middle
 * components accepting a prop they don't use and only forwarding it.
 *
 * Context is a locker. The Provider puts a value in; any component below it
 * in the tree takes the value out directly with useContext, no matter how
 * deep it sits.
 */

// The default (null) is what useContext returns if a component reads this
// context WITHOUT a Provider above it. We use that to detect the mistake.
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // useLocalStorage instead of useState, so the choice survives a refresh.
  //
  // The fallback reads what the anti-flash script in index.html already decided
  // (saved choice, else the OS preference) and wrote onto <html>. Recomputing
  // it here would risk the two disagreeing — React would then "correct" the
  // first paint and produce exactly the flash the script exists to prevent.
  const [theme, setTheme] = useLocalStorage(
    STORAGE_KEYS.theme,
    document.documentElement.dataset.theme || "light"
  );

  // Write the theme onto <html data-theme="dark">. index.css then restyles
  // the entire app by redefining ~10 CSS variables under that selector.
  // This is a side effect on the DOM outside React's tree, which is exactly
  // what useEffect is for.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    // Updater form: "whatever it is now, flip it". Never reads a stale value.
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, [setTheme]);

  // Why useMemo here: the Provider's `value` is compared by reference.
  // Writing value={{ theme, toggleTheme }} builds a NEW object on every
  // render of ThemeProvider, so every consumer would re-render every time —
  // silently undoing the memo work from Day 34.
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * A custom hook wrapping useContext. Two benefits over exporting the raw
 * context: callers write useTheme() instead of useContext(ThemeContext),
 * and forgetting the Provider throws a sentence you can act on instead of
 * "Cannot destructure property 'theme' of 'null'".
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error("useTheme() must be called inside a <ThemeProvider>");
  }
  return context;
}

export default ThemeContext;
