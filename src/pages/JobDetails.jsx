import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { STATUSES } from "../constants";
import { formatDate } from "../utils/date";
import { validateJob } from "../utils/validateJob";

/**
 * JobDetails — Days 24–25. The dynamic "/jobs/:id" route.
 *
 * Two router hooks star here:
 *   useParams()  reads the ":id" segment out of the URL
 *   useNavigate() moves the user to another route from code (after save/delete)
 */
function JobDetails({ jobs, onEdit, onDelete }) {
  // URL segments are ALWAYS strings — "/jobs/1722902400000" gives you "1722902400000",
  // never a number. Our ids are numbers from Date.now(), so a === comparison
  // would silently never match. Number() fixes it. This bug costs everyone an hour once.
  const { id } = useParams();
  const jobId = Number(id);
  const navigate = useNavigate();

  const job = jobs.find((item) => item.id === jobId);

  const [isEditing, setIsEditing] = useState(false);
  // Pre-fill the edit form from the existing job. `job || {}` guards the case
  // where the id is bogus — hooks must run before any early return, so this
  // useState line executes even when `job` is undefined.
  const [draft, setDraft] = useState(() => ({ ...(job || {}) }));
  const [errors, setErrors] = useState({});

  // The "job not found" case: someone typed /jobs/9999 or deleted this job
  // in another tab. Handle it — do not let .company crash on undefined.
  if (!job) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty">
            <p className="empty__title">Application not found</p>
            <p className="empty__text">
              No job with id {id}. It may have been deleted.
            </p>
            <Link className="btn btn--primary" to="/jobs">
              Back to all jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function handleDraftChange(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));

    // Day 12's rule, applied here too: stop showing an error the moment the
    // user starts fixing that field.
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function handleSave(event) {
    event.preventDefault();

    // A bare `return` here would make the Save button look broken: nothing
    // saves, nothing closes, and nothing tells the user why. Show the reason.
    const found = validateJob(draft);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    onEdit(job.id, {
      company: draft.company.trim(),
      role: draft.role.trim(),
      status: draft.status,
      dateApplied: draft.dateApplied,
      notes: draft.notes.trim(),
    });
    setErrors({});
    setIsEditing(false);
  }

  function handleDelete() {
    onDelete(job.id);
    // The job this page is showing no longer exists, so we cannot stay here.
    // `replace: true` swaps the history entry instead of adding one, so the
    // browser Back button doesn't return to a details page for a dead job.
    navigate("/jobs", { replace: true });
  }

  const badgeClass = `badge badge--${job.status.toLowerCase()}`;

  return (
    <div className="page">
      <div className="container container--narrow">
        {/* navigate(-1) is "go back one entry", same as the browser's back button */}
        <button type="button" className="link-back" onClick={() => navigate(-1)}>
          ← Back
        </button>

        {isEditing ? (
          <form className="form panel" onSubmit={handleSave}>
            <h1 className="page__title">Edit application</h1>

            <div className="form__row">
              <div className="field">
                <label className="field__label" htmlFor="edit-company">Company</label>
                <input
                  id="edit-company"
                  name="company"
                  className={errors.company ? "field__input field__input--error" : "field__input"}
                  value={draft.company}
                  onChange={handleDraftChange}
                  aria-invalid={Boolean(errors.company)}
                />
                {errors.company && (
                  <p className="field__error" role="alert">{errors.company}</p>
                )}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="edit-role">Role</label>
                <input
                  id="edit-role"
                  name="role"
                  className={errors.role ? "field__input field__input--error" : "field__input"}
                  value={draft.role}
                  onChange={handleDraftChange}
                  aria-invalid={Boolean(errors.role)}
                />
                {errors.role && <p className="field__error" role="alert">{errors.role}</p>}
              </div>
            </div>

            <div className="form__row">
              <div className="field">
                <label className="field__label" htmlFor="edit-status">Status</label>
                <select
                  id="edit-status"
                  name="status"
                  className="field__input"
                  value={draft.status}
                  onChange={handleDraftChange}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="edit-date">Date applied</label>
                <input
                  id="edit-date"
                  name="dateApplied"
                  type="date"
                  className={errors.dateApplied ? "field__input field__input--error" : "field__input"}
                  value={draft.dateApplied}
                  onChange={handleDraftChange}
                  aria-invalid={Boolean(errors.dateApplied)}
                />
                {errors.dateApplied && (
                  <p className="field__error" role="alert">{errors.dateApplied}</p>
                )}
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="edit-notes">Notes</label>
              <textarea
                id="edit-notes"
                name="notes"
                rows="4"
                className="field__input"
                value={draft.notes}
                onChange={handleDraftChange}
              />
            </div>

            <div className="form__actions">
              <button type="submit" className="btn btn--primary">Save changes</button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setDraft({ ...job }); // throw away edits
                  setErrors({});
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <article className="panel">
            <div className="detail__head">
              <div>
                <h1 className="page__title">{job.company}</h1>
                <p className="page__subtitle">{job.role}</p>
              </div>
              <span className={badgeClass}>{job.status}</span>
            </div>

            <dl className="detail__grid">
              <div>
                <dt>Date applied</dt>
                <dd>{formatDate(job.dateApplied)}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{job.status}</dd>
              </div>
              <div>
                <dt>Reference id</dt>
                <dd>{job.id}</dd>
              </div>
            </dl>

            <h2 className="section__title">Notes</h2>
            <p className="detail__notes">{job.notes || "No notes added yet."}</p>

            <div className="form__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setDraft({ ...job }); // re-sync the draft before opening
                  setErrors({});
                  setIsEditing(true);
                }}
              >
                Edit
              </button>
              <button type="button" className="btn btn--danger" onClick={handleDelete}>
                Delete application
              </button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

export default JobDetails;
