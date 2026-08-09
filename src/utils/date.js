/**
 * Date helpers.
 *
 * Dates are stored as plain "YYYY-MM-DD" strings — exactly what an
 * <input type="date"> gives you and takes back. Storing the raw string
 * (instead of a Date object) means JSON.stringify round-trips it perfectly
 * through localStorage, with no timezone surprises.
 */

/** "2026-08-09" -> "9 Aug 2026". Returns "—" for missing/invalid input. */
export function formatDate(isoDate) {
  if (!isoDate) return "—";

  // "2026-08-09" parsed as UTC would show as the 8th in negative timezones,
  // so we split the string and build a LOCAL date instead. This is the classic
  // off-by-one-day bug and it bites everyone once.
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day); // months are 0-indexed in JS

  if (Number.isNaN(date.getTime())) return isoDate; // not a date we understand

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Today as "YYYY-MM-DD" — the default value for the date input. */
export function todayISO() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
