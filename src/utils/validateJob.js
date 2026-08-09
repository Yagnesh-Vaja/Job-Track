/**
 * One validation rule set, shared by both forms.
 *
 * AddJobForm (Day 12) and the edit form on JobDetails (Day 25) ask the same
 * questions of the same fields. Writing the rules twice guarantees they drift:
 * you add a rule to one form, forget the other, and the app quietly accepts
 * bad data through half its doors. One function, two callers.
 *
 * Returns an object of { field: message }. An empty object means valid, which
 * is why callers check Object.keys(errors).length.
 */
export function validateJob(draft) {
  const errors = {};

  // .trim() so a field of nothing but spaces counts as empty.
  if (!draft.company?.trim()) errors.company = "Company name is required";
  if (!draft.role?.trim()) errors.role = "Role is required";
  if (!draft.dateApplied) errors.dateApplied = "Pick the date you applied";

  return errors;
}

export default validateJob;
