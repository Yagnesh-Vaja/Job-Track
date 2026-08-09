import { useFetch } from "../hooks/useFetch";
import { ADVICE_URL } from "../constants";

/**
 * QuoteBox — Days 18–19, rewritten on Day 33.
 *
 * The Day 19 version held three useState calls and a useEffect full of
 * try/catch. After extracting useFetch on Day 33, all of that machinery
 * moved into the hook and this component became one line of logic plus
 * three branches of markup.
 *
 * That before/after is the clearest demonstration of what custom hooks are
 * for: the same behaviour, none of the plumbing.
 */
function QuoteBox() {
  const { data, loading, error, refetch } = useFetch(ADVICE_URL);

  return (
    <section className="quote" aria-live="polite">
      <div className="quote__head">
        <span className="quote__label">Advice for the grind</span>
        <button
          type="button"
          className="quote__refresh"
          onClick={refetch}
          disabled={loading} // stop double-firing while a request is in flight
        >
          {loading ? "…" : "↻ New"}
        </button>
      </div>

      {/* The loading / error / data trio. Order matters — check loading and
          error FIRST, because `data` is still null in both of those states
          and reading data.slip.advice would crash. */}
      {loading && <p className="quote__text quote__text--muted">Fetching…</p>}

      {error && !loading && (
        <div>
          <p className="quote__text quote__text--error">
            Couldn&apos;t load advice: {error}
          </p>
          <button type="button" className="btn btn--ghost" onClick={refetch}>
            Try again
          </button>
        </div>
      )}

      {/* Optional chaining (?.) so a shape change in the API can't crash the
          page — the whole expression just becomes undefined. */}
      {!loading && !error && data?.slip?.advice && (
        <blockquote className="quote__text">“{data.slip.advice}”</blockquote>
      )}
    </section>
  );
}

export default QuoteBox;
