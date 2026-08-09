import { useEffect, useRef, useState } from "react";
import { STATUSES } from "../constants";
import { todayISO } from "../utils/date";

/**
 * AddJobForm — Days 8, 9, 12, 20.
 *
 * Every input here is a CONTROLLED COMPONENT: React state is the single
 * source of truth, the input's `value` comes from state, and `onChange`
 * writes back to state. The DOM never holds data React doesn't know about.
 *
 * (An input with `value` but no `onChange` is the classic beginner freeze:
 *  React pins the value and your typing goes nowhere.)
 */

// One state object for the whole form beats five useState calls — adding a
// sixth field later means adding one line here, not a new hook.
const BLANK_FORM = {
  company: "",
  role: "",
  status: "Applied",
  dateApplied: "",
  notes: "",
};

function AddJobForm({ onAdd, onCancel }) {
  const [form, setForm] = useState({ ...BLANK_FORM, dateApplied: todayISO() });
  const [errors, setErrors] = useState({});

  // Day 20 — useRef. A ref is a box that survives re-renders but, unlike
  // state, changing it does NOT trigger one. Here it holds the real DOM node.
  const companyInputRef = useRef(null);

  // Autofocus the first field when the form appears, so you can start typing
  // immediately. Empty dependency array = run once, after the first render
  // (the DOM node doesn't exist before that, so this can't go in the body).
  useEffect(() => {
    companyInputRef.current?.focus();
  }, []);

  // ONE change handler for every field, wired up by the input's name attribute.
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));

    // Day 12 — clear this field's error the moment the user starts fixing it.
    // Nagging someone while they type is bad UX.
    setErrors((previous) => {
      if (!previous[name]) return previous; // no error -> no state update
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function validate() {
    const found = {};
    if (!form.company.trim()) found.company = "Company name is required";
    if (!form.role.trim()) found.role = "Role is required";
    if (!form.dateApplied) found.dateApplied = "Pick the date you applied";
    return found;
  }

  function handleSubmit(event) {
    // Without this, the browser does a full page reload on submit and your
    // React state is wiped. It is the #1 "my form clears itself" bug.
    event.preventDefault();

    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return; // stop — don't add an invalid job
    }

    onAdd({
      id: Date.now(), // milliseconds since 1970 — unique enough, and sortable
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      dateApplied: form.dateApplied,
      notes: form.notes.trim(),
    });

    // Reset so the form is ready for the next entry.
    setForm({ ...BLANK_FORM, dateApplied: todayISO() });
    setErrors({});
    companyInputRef.current?.focus();
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="company">
            Company <span aria-hidden="true">*</span>
          </label>
          <input
            id="company"
            name="company"
            ref={companyInputRef}
            className={errors.company ? "field__input field__input--error" : "field__input"}
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. Infosys"
            autoComplete="off"
          />
          {/* role="alert" makes screen readers announce the error immediately */}
          {errors.company && (
            <p className="field__error" role="alert">{errors.company}</p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="role">
            Role <span aria-hidden="true">*</span>
          </label>
          <input
            id="role"
            name="role"
            className={errors.role ? "field__input field__input--error" : "field__input"}
            value={form.role}
            onChange={handleChange}
            placeholder="e.g. React Developer"
            autoComplete="off"
          />
          {errors.role && <p className="field__error" role="alert">{errors.role}</p>}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            className="field__input"
            value={form.status}
            onChange={handleChange}
          >
            {/* Building <option>s from the constant means the form, the filter
                bar and the stats page can never disagree about the statuses. */}
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="dateApplied">Date applied</label>
          <input
            id="dateApplied"
            name="dateApplied"
            type="date"
            className={errors.dateApplied ? "field__input field__input--error" : "field__input"}
            value={form.dateApplied}
            onChange={handleChange}
          />
          {errors.dateApplied && (
            <p className="field__error" role="alert">{errors.dateApplied}</p>
          )}
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          name="notes"
          rows="2"
          className="field__input"
          value={form.notes}
          onChange={handleChange}
          placeholder="Referral, interview dates, anything worth remembering"
        />
      </div>

      <div className="form__actions">
        {/* type="submit" fires onSubmit — which also makes Enter work in any field */}
        <button type="submit" className="btn btn--primary">Add application</button>
        {onCancel && (
          // type="button" is essential: inside a <form>, a button with no
          // type defaults to "submit" and would submit on every click.
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default AddJobForm;
