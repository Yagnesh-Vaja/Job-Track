import JobCard from "./JobCard";

/**
 * JobList — Day 3 (.map) + Day 4 (empty state).
 *
 * This component is deliberately dumb: it receives an array and renders it.
 * It doesn't know about search, filters, or where the data came from. That
 * makes it reusable — Dashboard shows the recent 3 through it, JobsPage
 * shows the filtered list through it, and neither needs a special case.
 */
function JobList({ jobs, onDelete, onCycleStatus, emptyMessage }) {
  // Day 4 — conditional rendering with an early return. Clearer than
  // wrapping the whole JSX below in a ternary.
  if (jobs.length === 0) {
    return (
      <div className="empty">
        <p className="empty__title">Nothing here yet</p>
        <p className="empty__text">
          {emptyMessage || "No jobs yet. Add your first one!"}
        </p>
      </div>
    );
  }

  return (
    <div className="job-grid">
      {jobs.map((job) => (
        // `key` is React's identity tag for a list item. It is NOT a prop —
        // JobCard cannot read it. React uses it to tell which item moved,
        // which was added and which was removed between two renders.
        //
        // Never use the array index as the key on a list that can be
        // reordered, filtered, or deleted from: after deleting item 0,
        // every remaining item's index shifts, React thinks their content
        // changed, and any local state inside those rows lands on the
        // wrong row. job.id is stable for the life of the job — use it.
        <JobCard
          key={job.id}
          job={job}
          onDelete={onDelete}
          onCycleStatus={onCycleStatus}
        />
      ))}
    </div>
  );
}

export default JobList;
