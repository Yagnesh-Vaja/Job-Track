import { memo } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../utils/date";
import { nextStatus } from "../constants";

/**
 * JobCard — one application.
 *
 * Days 2/4/5: props, dynamic badge colour, styling.
 * Day 10:     the delete button calls a function it received as a prop.
 * Day 11:     clicking the badge cycles the status.
 * Day 34:     wrapped in memo (see the bottom of this file).
 */
function JobCard({ job, onDelete, onCycleStatus }) {
  // Destructuring in the body instead of the signature, so `job` itself is
  // still available to pass along whole.
  const { id, company, role, status, dateApplied, notes } = job;

  // Dynamic className: "badge badge--interview". The CSS file has one rule
  // per status, so adding a 5th status later is a CSS change, not a JS one.
  const badgeClass = `badge badge--${status.toLowerCase()}`;

  return (
    <article className="card">
      <div className="card__head">
        <div>
          <h3 className="card__company">{company}</h3>
          <p className="card__role">{role}</p>
        </div>

        {/* Day 11 — the card already knows its own status, so it works out
            the next one and reports the RESULT upward. The parent stays dumb
            and the reducer stays pure: no lookups, no reading current state. */}
        <button
          type="button"
          className={badgeClass}
          onClick={() => onCycleStatus(id, nextStatus(status))}
          title={`Click to mark as ${nextStatus(status)}`}
        >
          {status}
        </button>
      </div>

      <dl className="card__meta">
        <dt>Applied</dt>
        <dd>{formatDate(dateApplied)}</dd>
      </dl>

      {/* && renders the <p> only when notes is a non-empty string.
          Careful: with a NUMBER on the left, 0 && ... renders a literal "0".
          With strings, "" is falsy and renders nothing, so this is safe. */}
      {notes && <p className="card__notes">{notes}</p>}

      <div className="card__actions">
        <Link className="btn btn--ghost" to={`/jobs/${id}`}>
          View details
        </Link>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => onDelete(id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

/**
 * Day 34 — React.memo.
 *
 * memo says: "if my props are shallow-equal to last time, skip re-rendering."
 * Deleting one job out of 50 re-renders the list; without memo all 50 cards
 * re-render, with memo only the ones whose props actually changed do.
 *
 * The catch that trips everyone up: memo compares props by REFERENCE. If the
 * parent recreates onDelete as a fresh arrow function each render, the prop is
 * "different" every time and memo never skips anything. That is exactly why
 * App wraps these handlers in useCallback — memo and useCallback only work
 * as a pair.
 */
export default memo(JobCard);
