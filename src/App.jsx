import { Suspense, lazy, useCallback, useEffect, useReducer } from "react";
import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import JobsPage from "./pages/JobsPage";
import JobDetails from "./pages/JobDetails";
import NotFound from "./pages/NotFound";

import { jobsReducer } from "./reducers/jobsReducer";
import { readStorage, writeStorage } from "./hooks/useLocalStorage";
import sampleJobs from "./data/sampleJobs";
import { STORAGE_KEYS } from "./constants";

/**
 * Day 36 — code splitting with React.lazy.
 *
 * This import does NOT run at startup. Vite puts StatsPage in a separate .js
 * chunk that the browser only downloads when someone visits /stats. Check the
 * Network tab: navigate to Stats and a new chunk appears mid-session.
 *
 * lazy() must live at module scope. Declaring it inside the component would
 * create a brand-new lazy component on every render, remounting the page and
 * re-triggering Suspense forever.
 */
const StatsPage = lazy(() => import("./pages/StatsPage"));

/**
 * The lazy initialiser for useReducer.
 *
 * Passing a function as the 3rd argument means React calls it ONCE, on mount,
 * to produce the starting state. Reading localStorage is comparatively slow,
 * and doing it inline would repeat that work on every single render.
 */
function initJobs() {
  return readStorage(STORAGE_KEYS.jobs, sampleJobs);
}

function App() {
  /**
   * Day 31 — useReducer instead of useState.
   *
   * useState is right when state is one simple value. Here, five different
   * operations all transform the same array, and each has to stay immutable.
   * useReducer moves that logic OUT of the component and into one pure,
   * testable function, so App stops being a pile of update handlers.
   *
   * Components no longer say "how" to change state, only "what happened":
   *   dispatch({ type: "DELETE_JOB", payload: id })
   *
   * This is also, almost exactly, how Redux works — learning it here means
   * Redux Toolkit later is a syntax change, not a new idea.
   */
  const [jobs, dispatch] = useReducer(jobsReducer, undefined, initJobs);

  // Days 14/15 — persistence. Runs after every change to `jobs`, and only
  // then, because of the [jobs] dependency array.
  //   no array      -> after EVERY render (usually a bug)
  //   []            -> once, on mount
  //   [jobs]        -> whenever `jobs` changes by reference
  useEffect(() => {
    writeStorage(STORAGE_KEYS.jobs, jobs);
  }, [jobs]);

  /**
   * Day 34 — useCallback.
   *
   * Without it, these arrow functions are rebuilt on every App render. Each
   * rebuild is a new object reference, so memo(JobCard) sees "props changed"
   * and re-renders all of them — the memo does nothing.
   *
   * The empty dependency array is safe here precisely BECAUSE we use dispatch:
   * React guarantees `dispatch` is stable for the component's lifetime, and
   * the reducer receives the current state as its first argument, so these
   * handlers never need to close over `jobs` and can never go stale.
   * That is a real advantage of useReducer over useState.
   */
  const handleAdd = useCallback((job) => {
    dispatch({ type: "ADD_JOB", payload: job });
  }, []);

  const handleDelete = useCallback((id) => {
    dispatch({ type: "DELETE_JOB", payload: id });
  }, []);

  const handleEdit = useCallback((id, changes) => {
    dispatch({ type: "EDIT_JOB", payload: { id, changes } });
  }, []);

  /**
   * Day 11 — status cycling. JobCard computes the next status (it already
   * renders the current one) and passes it up, so this handler never needs
   * to read `jobs` — which is what keeps its dependency array empty.
   */
  const handleCycleStatus = useCallback((id, status) => {
    dispatch({ type: "UPDATE_STATUS", payload: { id, status } });
  }, []);

  // Uses the LOAD_JOBS action to drop the sample data back in — handy when
  // someone browsing your portfolio deletes everything and sees a blank page.
  const handleRestoreSamples = useCallback(() => {
    dispatch({ type: "LOAD_JOBS", payload: sampleJobs });
  }, []);

  return (
    <>
      <Navbar jobCount={jobs.length} />

      <main>
        {/**
         * Day 22 — the route table. The router matches the URL against these
         * and renders the ONE element that wins.
         *
         * State flows down as props here rather than through a JobsContext:
         * App owns `jobs`, so every page receives exactly what it needs. Only
         * `theme` uses Context, because it is needed at every depth and
         * changes rarely — the textbook case for Context.
         */}
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                jobs={jobs}
                onDelete={handleDelete}
                onCycleStatus={handleCycleStatus}
              />
            }
          />
          <Route
            path="/jobs"
            element={
              <JobsPage
                jobs={jobs}
                onAdd={handleAdd}
                onDelete={handleDelete}
                onCycleStatus={handleCycleStatus}
                onRestoreSamples={handleRestoreSamples}
              />
            }
          />
          {/* ":id" is a URL PARAMETER — it matches any value and hands it to
              useParams(). /jobs/123 and /jobs/999 both land here. */}
          <Route
            path="/jobs/:id"
            element={
              <JobDetails jobs={jobs} onEdit={handleEdit} onDelete={handleDelete} />
            }
          />
          <Route
            path="/stats"
            element={
              // Suspense shows its fallback while the lazy chunk downloads.
              // A lazy component without a Suspense boundary above it throws.
              <Suspense fallback={<div className="page container">Loading stats…</div>}>
                <StatsPage jobs={jobs} />
              </Suspense>
            }
          />
          {/* Day 23 — the catch-all. Anything unmatched renders the 404. */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          JobTrack — built while learning React, one day at a time.
        </div>
      </footer>
    </>
  );
}

export default App;
