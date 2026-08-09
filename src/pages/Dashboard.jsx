import { useMemo } from "react";
import { Link } from "react-router-dom";
import JobList from "../components/JobList";
import QuoteBox from "../components/QuoteBox";
import { STATUSES } from "../constants";

/**
 * Dashboard — Day 28. The "/" route.
 *
 * The point of this page is REUSE: it introduces no new components. JobList
 * and QuoteBox were both built for other purposes and are dropped in here
 * unchanged, because they take everything they need through props.
 */
function Dashboard({ jobs, onDelete, onCycleStatus }) {
  // Derived data: counts are CALCULATED from jobs, never stored separately.
  // If they were stored, every add/delete would need to remember to update
  // them, and one forgotten spot means wrong numbers forever.
  const counts = useMemo(() => {
    const result = {};
    for (const status of STATUSES) {
      result[status] = jobs.filter((job) => job.status === status).length;
    }
    return result;
  }, [jobs]);

  // The three most recently applied-to companies.
  // [...jobs] copies first — .sort() mutates the array it's called on, and
  // mutating props/state in place is exactly what React tells you not to do.
  const recent = useMemo(
    () =>
      [...jobs]
        .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied))
        .slice(0, 3),
    [jobs]
  );

  return (
    <div className="page">
      <div className="container">
        <header className="page__header">
          <div>
            <h1 className="page__title">Dashboard</h1>
            <p className="page__subtitle">
              {jobs.length === 0
                ? "No applications tracked yet."
                : `Tracking ${jobs.length} applications.`}
            </p>
          </div>
          <Link className="btn btn--primary" to="/jobs">
            Manage applications
          </Link>
        </header>

        <div className="stat-row">
          {STATUSES.map((status) => (
            <div className={`stat stat--${status.toLowerCase()}`} key={status}>
              <span className="stat__value">{counts[status]}</span>
              <span className="stat__label">{status}</span>
            </div>
          ))}
        </div>

        <QuoteBox />

        <section className="section">
          <h2 className="section__title">Recent applications</h2>
          <JobList
            jobs={recent}
            onDelete={onDelete}
            onCycleStatus={onCycleStatus}
            emptyMessage="Add your first application from the Jobs page."
          />
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
