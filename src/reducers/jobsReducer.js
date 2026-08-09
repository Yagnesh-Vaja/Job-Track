/**
 * jobsReducer — Day 30.
 *
 * A reducer is a PURE function with the signature:
 *
 *     (currentState, action) => newState
 *
 * "Pure" means: same inputs -> same output, and it touches nothing outside
 * itself. No fetch, no localStorage, no Date.now(), no mutating `state`.
 * That purity is why reducers are trivial to unit-test and why React can
 * safely call them twice in StrictMode.
 *
 * An `action` is just an object: { type: "DELETE_JOB", payload: 123 }.
 * `type` says WHAT happened, `payload` carries the data it needs.
 *
 * Every branch returns a BRAND NEW array. Never state.push(...) — React
 * compares the old and new state by reference (Object.is). Mutating in place
 * leaves the reference identical, so React concludes "nothing changed" and
 * skips the re-render.
 */
export function jobsReducer(state, action) {
  switch (action.type) {
    // Replace the whole list — used when hydrating from storage or resetting.
    case "LOAD_JOBS":
      return action.payload;

    // Newest first, so a job you just added appears at the top of the list.
    case "ADD_JOB":
      return [action.payload, ...state];

    // .filter() already returns a new array — nothing to spread.
    case "DELETE_JOB":
      return state.filter((job) => job.id !== action.payload);

    // The immutable "update one item in an array" pattern:
    // map over everything, rebuild only the match, return the rest untouched.
    case "UPDATE_STATUS":
      return state.map((job) =>
        job.id === action.payload.id
          ? { ...job, status: action.payload.status }
          : job
      );

    // Same shape, but merges an object of changes instead of one field.
    // Spread order matters: { ...job, ...changes } lets changes win.
    case "EDIT_JOB":
      return state.map((job) =>
        job.id === action.payload.id
          ? { ...job, ...action.payload.changes }
          : job
      );

    default:
      // Throwing turns a silent typo ("DELET_JOB") into a loud, findable
      // crash — and the ErrorBoundary from Day 36 catches it.
      throw new Error(`jobsReducer: unknown action type "${action.type}"`);
  }
}

export default jobsReducer;
