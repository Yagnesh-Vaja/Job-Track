/**
 * Seed data — used the very first time the app runs (before localStorage
 * has anything in it). Every object here matches the data shape the whole
 * app revolves around:
 *
 *   { id, company, role, status, dateApplied, notes }
 *
 * `id` is a number from Date.now(). Real ids come from Date.now() at creation
 * time; these are hard-coded so they stay stable across reloads.
 */
const sampleJobs = [
  {
    id: 1722902400000,
    company: "Infosys",
    role: "React Developer",
    status: "Applied",
    dateApplied: "2026-08-06",
    notes: "Referred by a college senior. JD mentions hooks + Redux.",
  },
  {
    id: 1722643200000,
    company: "Zoho",
    role: "Frontend Engineer",
    status: "Interview",
    dateApplied: "2026-08-03",
    notes: "Round 1 cleared. Round 2 is a live coding round on 12 Aug.",
  },
  {
    id: 1722297600000,
    company: "Freshworks",
    role: "UI Developer",
    status: "Offer",
    dateApplied: "2026-07-30",
    notes: "Offer received. Need to reply before 20 Aug.",
  },
  {
    id: 1721952000000,
    company: "TCS Digital",
    role: "Junior React Developer",
    status: "Rejected",
    dateApplied: "2026-07-26",
    notes: "Rejected after aptitude round. Revise DSA basics.",
  },
  {
    id: 1721692800000,
    company: "Razorpay",
    role: "Frontend Intern",
    status: "Applied",
    dateApplied: "2026-07-23",
    notes: "Applied through the careers portal. No response yet.",
  },
];

export default sampleJobs;
