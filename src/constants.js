/**
 * Shared constants.
 *
 * Not in the original plan's folder skeleton, but the status list is needed by
 * the form, the badge, the filter buttons, the reducer and the stats page.
 * One source of truth beats five copies that drift apart.
 */

/** The status lifecycle, in cycle order. Order matters — nextStatus() walks it. */
export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

/**
 * Given a status, return the next one, wrapping around at the end.
 * Rejected -> Applied, because % (modulo) wraps the index back to 0.
 */
export function nextStatus(current) {
  const index = STATUSES.indexOf(current);
  // indexOf returns -1 for an unknown status; (-1 + 1) % 4 === 0 -> "Applied".
  return STATUSES[(index + 1) % STATUSES.length];
}

/** localStorage keys. Namespaced so we never collide with another app on localhost. */
export const STORAGE_KEYS = {
  jobs: "jobtrack.jobs",
  theme: "jobtrack.theme",
};

/** Free, no-API-key endpoint used by QuoteBox (Day 18). */
export const ADVICE_URL = "https://api.adviceslip.com/advice";
