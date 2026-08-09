import { useMemo, useRef, useState } from "react";
import AddJobForm from "../components/AddJobForm";
import FilterButtons from "../components/FilterButtons";
import JobList from "../components/JobList";
import SearchBar from "../components/SearchBar";
import { STATUSES } from "../constants";

/**
 * JobsPage — the "/jobs" route. Where search (Day 16), filters (Day 17),
 * the add form (Days 8–12) and useMemo (Day 35) all meet.
 *
 * Note where state lives: `query` and `statusFilter` are LOCAL to this page,
 * because nothing else in the app cares about them. `jobs` comes down from
 * App, because Dashboard, JobDetails and StatsPage need it too. That is the
 * whole rule for "lifting state up" — put state in the closest common parent
 * of everything that uses it, and no higher.
 */
function JobsPage({ jobs, onAdd, onDelete, onCycleStatus, onRestoreSamples }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  // Day 20 — a ref used to scroll, not to focus. Refs are the escape hatch
  // for talking to real DOM nodes.
  const topRef = useRef(null);

  // Step 1: apply the SEARCH only. Kept separate so the filter-button counts
  // below can reflect the current search, which is what a user expects.
  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return jobs;
    return jobs.filter(
      (job) =>
        job.company.toLowerCase().includes(needle) ||
        job.role.toLowerCase().includes(needle)
    );
  }, [jobs, query]);

  const counts = useMemo(() => {
    const result = { All: searched.length };
    for (const status of STATUSES) {
      result[status] = searched.filter((job) => job.status === status).length;
    }
    return result;
  }, [searched]);

  /**
   * Step 2: apply the STATUS filter on top of the search.
   *
   * Day 35 — useMemo. It caches this array between renders and only
   * recomputes when `searched` or `statusFilter` change. Typing in an
   * unrelated input elsewhere no longer rebuilds the list.
   *
   * Just as important: the RESULT keeps the same reference when nothing
   * changed, so the memo() on JobCard actually gets a chance to skip work.
   * (Honestly: at 5 jobs this is not a speed win. Measure in the Profiler
   * before reaching for useMemo in real code — the plan is right that you
   * should never optimise blindly.)
   */
  const visibleJobs = useMemo(() => {
    if (statusFilter === "All") return searched;
    return searched.filter((job) => job.status === statusFilter);
  }, [searched, statusFilter]);

  function handleAdd(job) {
    onAdd(job);
    setShowForm(false);
    // Scroll the user back to the top so they see the new card land.
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="page" ref={topRef}>
      <div className="container">
        <header className="page__header">
          <div>
            <h1 className="page__title">All applications</h1>
            <p className="page__subtitle">
              Search, filter, and update the status of every job you&apos;ve applied to.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setShowForm((open) => !open)}
          >
            {showForm ? "Close form" : "+ Add application"}
          </button>
        </header>

        {/* Mounting the form only when needed is what makes the Day 20
            autofocus effect fire at the right moment — the component is
            created fresh each time it opens. */}
        {showForm && (
          <AddJobForm onAdd={handleAdd} onCancel={() => setShowForm(false)} />
        )}

        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} resultCount={searched.length} />
          <FilterButtons active={statusFilter} onChange={setStatusFilter} counts={counts} />
        </div>

        <JobList
          jobs={visibleJobs}
          onDelete={onDelete}
          onCycleStatus={onCycleStatus}
          emptyMessage={
            jobs.length === 0
              ? "No jobs yet. Add your first one!"
              : "No applications match this search and filter."
          }
        />

        {jobs.length === 0 && (
          <div className="restore">
            <button type="button" className="btn btn--ghost" onClick={onRestoreSamples}>
              Restore sample data
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default JobsPage;
