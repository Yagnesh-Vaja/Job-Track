import { useCallback, useEffect, useState } from "react";

/**
 * Day 33 — useFetch.
 *
 * Wraps the loading / error / data trio that every network call needs,
 * so components can stop re-implementing it:
 *
 *   const { data, loading, error, refetch } = useFetch(url);
 *
 * Returning an OBJECT (not an array like useState) matters: callers can
 * destructure only what they need, in any order, without inventing names
 * for positions they don't care about.
 */
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Bumping this number changes the effect's dependencies, which is how
  // refetch() forces the effect to run again without changing the URL.
  const [reloadCount, setReloadCount] = useState(0);

  const refetch = useCallback(() => setReloadCount((n) => n + 1), []);

  useEffect(() => {
    // An AbortController lets us cancel an in-flight request. Without this,
    // a slow response arriving after the component unmounts would call
    // setState on a dead component — the classic React memory-leak warning.
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    async function run() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          // fetch only rejects on NETWORK failure, never on 404 or 500 —
          // no-store stops the browser serving a stale cached body when
          // the user hits "Try again".
          cache: "no-store",
        });

        // ...so we have to check response.ok by hand. This is the single
        // most commonly forgotten line in React interview answers.
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const json = await response.json();
        setData(json);
        setLoading(false);
      } catch (err) {
        // An abort is US cancelling on purpose, not a real failure —
        // showing an error for it would be a lie. Leave loading alone too:
        // the effect run that replaced this one owns the state now.
        if (err.name === "AbortError") return;
        setError(err.message || "Something went wrong");
        setLoading(false);
      }
    }

    run();

    // The cleanup function. React runs it before the next effect and on
    // unmount. In StrictMode during development React deliberately mounts,
    // unmounts and remounts every component once — so you WILL see two
    // requests in the Network tab. That is the bug-detector working, not a bug.
    return () => controller.abort();
  }, [url, reloadCount]);

  return { data, loading, error, refetch };
}

export default useFetch;
