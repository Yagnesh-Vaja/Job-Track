/**
 * Smoke tests — beyond the 42-day plan, but they prove the app actually
 * works instead of merely compiling. Run them with `npm test`.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import App from "../App";
import ErrorBoundary from "../components/ErrorBoundary";
import { ThemeProvider } from "../context/ThemeContext";
import { jobsReducer } from "../reducers/jobsReducer";
import { validateJob } from "../utils/validateJob";
import { nextStatus, STATUSES, STORAGE_KEYS } from "../constants";
import { formatDate } from "../utils/date";
import sampleJobs from "../data/sampleJobs";

/** Mount the whole app the way main.jsx does, but with an in-memory router. */
function renderApp(initialRoute = "/") {
  return render(
    <ErrorBoundary>
      <MemoryRouter initialEntries={[initialRoute]}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </MemoryRouter>
    </ErrorBoundary>
  );
}

beforeEach(() => {
  localStorage.clear();
  // QuoteBox hits a real network in useFetch — stub it so tests are offline-safe.
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ slip: { id: 1, advice: "Keep applying." } }),
      })
    )
  );
});

/* ------------------------------------------------------------------ */
describe("jobsReducer (Day 30)", () => {
  const base = [
    { id: 1, company: "A", role: "Dev", status: "Applied", dateApplied: "2026-01-01", notes: "" },
    { id: 2, company: "B", role: "Eng", status: "Offer", dateApplied: "2026-01-02", notes: "" },
  ];

  it("ADD_JOB puts the new job first and does not mutate the old array", () => {
    const newJob = { id: 3, company: "C", role: "UI", status: "Applied", dateApplied: "2026-01-03", notes: "" };
    const next = jobsReducer(base, { type: "ADD_JOB", payload: newJob });

    expect(next).toHaveLength(3);
    expect(next[0].id).toBe(3);
    expect(base).toHaveLength(2); // the critical immutability check
    expect(next).not.toBe(base); // new reference, so React re-renders
  });

  it("DELETE_JOB removes only the matching id", () => {
    const next = jobsReducer(base, { type: "DELETE_JOB", payload: 1 });
    expect(next.map((j) => j.id)).toEqual([2]);
  });

  it("UPDATE_STATUS rebuilds only the target object", () => {
    const next = jobsReducer(base, { type: "UPDATE_STATUS", payload: { id: 1, status: "Interview" } });
    expect(next[0].status).toBe("Interview");
    expect(next[1]).toBe(base[1]); // untouched item keeps its identity
    expect(base[0].status).toBe("Applied");
  });

  it("EDIT_JOB merges changes over the existing job", () => {
    const next = jobsReducer(base, { type: "EDIT_JOB", payload: { id: 2, changes: { company: "B2" } } });
    expect(next[1]).toMatchObject({ id: 2, company: "B2", role: "Eng" });
  });

  it("LOAD_JOBS replaces everything", () => {
    expect(jobsReducer(base, { type: "LOAD_JOBS", payload: [] })).toEqual([]);
  });

  it("throws loudly on an unknown action so typos surface", () => {
    expect(() => jobsReducer(base, { type: "NOPE" })).toThrow(/unknown action/i);
  });
});

/* ------------------------------------------------------------------ */
describe("pure helpers", () => {
  it("nextStatus cycles and wraps around", () => {
    expect(nextStatus("Applied")).toBe("Interview");
    expect(nextStatus("Interview")).toBe("Offer");
    expect(nextStatus("Offer")).toBe("Rejected");
    expect(nextStatus("Rejected")).toBe("Applied"); // the wrap
  });

  it("formatDate is timezone-safe and handles blanks", () => {
    expect(formatDate("2026-08-09")).toBe("9 Aug 2026");
    expect(formatDate("")).toBe("—");
    expect(formatDate(null)).toBe("—");
  });

  it("validateJob flags blanks and whitespace-only input", () => {
    expect(validateJob({ company: "A", role: "B", dateApplied: "2026-01-01" })).toEqual({});
    expect(validateJob({ company: "   ", role: "B", dateApplied: "2026-01-01" })).toHaveProperty("company");
    expect(validateJob({ company: "A", role: "", dateApplied: "2026-01-01" })).toHaveProperty("role");
    expect(validateJob({ company: "A", role: "B", dateApplied: "" })).toHaveProperty("dateApplied");
  });
});

/* ------------------------------------------------------------------ */
describe("Dashboard (Days 22, 28)", () => {
  it("renders the navbar, counts and sample jobs", async () => {
    renderApp("/");

    expect(screen.getByText("Track")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    // 5 sample jobs seed the app on first run. Scope to the navbar — the
    // Dashboard subtitle says "Tracking 5 applications." too.
    const nav = screen.getByRole("navigation");
    expect(within(nav).getByText(/5 applications/)).toBeInTheDocument();
    // Recent 3, newest first by dateApplied
    expect(screen.getByRole("heading", { name: "Infosys" })).toBeInTheDocument();
    // Flush the QuoteBox fetch so the test doesn't end mid-state-update
    await screen.findByText(/Keep applying/);
  });

  it("shows the fetched advice once loading resolves", async () => {
    renderApp("/");
    expect(await screen.findByText(/Keep applying/)).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
describe("JobsPage — CRUD, search, filters (Phases 2 & 3)", () => {
  it("adds a job through the validated form and persists it", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    await user.click(screen.getByRole("button", { name: /add application/i }));

    // Day 12 — submitting empty must be blocked
    await user.click(screen.getByRole("button", { name: /^Add application$/ }));
    expect(await screen.findByText(/company name is required/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/company/i), "Swiggy");
    await user.type(screen.getByLabelText(/^role/i), "Frontend Dev");
    await user.click(screen.getByRole("button", { name: /^Add application$/ }));

    expect(await screen.findByRole("heading", { name: "Swiggy" })).toBeInTheDocument();
    expect(screen.getByText(/6 applications/)).toBeInTheDocument();

    // Days 14/15 — it reached localStorage
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.jobs));
    expect(stored.some((j) => j.company === "Swiggy")).toBe(true);
  });

  it("deletes a job", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    const card = screen.getByRole("heading", { name: "Zoho" }).closest("article");
    await user.click(within(card).getByRole("button", { name: /delete/i }));

    expect(screen.queryByRole("heading", { name: "Zoho" })).not.toBeInTheDocument();
    expect(screen.getByText(/4 applications/)).toBeInTheDocument();
  });

  it("cycles a status when the badge is clicked (Day 11)", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    const card = screen.getByRole("heading", { name: "Infosys" }).closest("article");
    expect(within(card).getByRole("button", { name: "Applied" })).toBeInTheDocument();

    await user.click(within(card).getByRole("button", { name: "Applied" }));
    expect(within(card).getByRole("button", { name: "Interview" })).toBeInTheDocument();
  });

  it("filters live as you search (Day 16)", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    await user.type(screen.getByRole("searchbox"), "zoho");

    expect(screen.getByRole("heading", { name: "Zoho" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Infosys" })).not.toBeInTheDocument();
  });

  it("combines the status filter with the search (Day 17)", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    // Scope to the filter group: each card's status badge is a button too,
    // so a bare getByRole("button", { name: /^Offer/ }) matches two elements.
    const filters = screen.getByRole("group", { name: /filter by status/i });
    await user.click(within(filters).getByRole("button", { name: /^Offer/ }));

    expect(screen.getByRole("heading", { name: "Freshworks" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Infosys" })).not.toBeInTheDocument();
  });

  it("shows the empty state when everything is filtered out (Day 4)", async () => {
    const user = userEvent.setup();
    renderApp("/jobs");

    await user.type(screen.getByRole("searchbox"), "zzzznotacompany");
    expect(screen.getByText(/no applications match/i)).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
describe("Routing (Phase 4)", () => {
  it("opens the details page for a real id (Day 24)", async () => {
    renderApp(`/jobs/${sampleJobs[1].id}`);
    expect(screen.getByRole("heading", { name: "Zoho" })).toBeInTheDocument();
    expect(screen.getByText(/Round 1 cleared/)).toBeInTheDocument();
  });

  it("handles a job id that does not exist", async () => {
    renderApp("/jobs/999999");
    expect(screen.getByText(/application not found/i)).toBeInTheDocument();
  });

  it("edits a job from the details page (Day 25)", async () => {
    const user = userEvent.setup();
    renderApp(`/jobs/${sampleJobs[0].id}`);

    await user.click(screen.getByRole("button", { name: /^edit$/i }));
    const companyInput = screen.getByLabelText(/company/i);
    await user.clear(companyInput);
    await user.type(companyInput, "Infosys Ltd");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("heading", { name: "Infosys Ltd" })).toBeInTheDocument();
  });

  it("shows an error instead of silently doing nothing on an invalid edit", async () => {
    const user = userEvent.setup();
    renderApp(`/jobs/${sampleJobs[0].id}`);

    await user.click(screen.getByRole("button", { name: /^edit$/i }));
    await user.clear(screen.getByLabelText(/company/i));
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    // The bug this replaced: the button appeared dead — no message, no close.
    expect(await screen.findByRole("alert")).toHaveTextContent(/company name is required/i);
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();

    // ...and the error clears as soon as they start fixing it
    await user.type(screen.getByLabelText(/company/i), "Infosys");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders the 404 for an unknown route (Day 23)", () => {
    renderApp("/does-not-exist");
    expect(screen.getByText("404")).toBeInTheDocument();
  });

  it("lazy-loads the stats page and draws bars (Days 29, 36)", async () => {
    renderApp("/stats");
    // Suspense fallback shows first, then the real page resolves
    expect(await screen.findByRole("heading", { name: "Stats" })).toBeInTheDocument();

    const meters = await screen.findAllByRole("meter");
    expect(meters).toHaveLength(STATUSES.length);
    // 2 of 5 sample jobs are "Applied" = 40%
    expect(screen.getByLabelText(/Applied: 2 applications/)).toHaveAttribute("aria-valuenow", "40");
  });
});

/* ------------------------------------------------------------------ */
describe("ThemeContext (Days 26-27)", () => {
  it("toggles the theme and remembers it in localStorage", async () => {
    const user = userEvent.setup();
    renderApp("/");

    expect(document.documentElement.dataset.theme).toBe("light");

    await user.click(screen.getByRole("button", { name: /switch to dark mode/i }));

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.theme))).toBe("dark");
  });
});

/* ------------------------------------------------------------------ */
describe("Persistence (Days 14-15, 32)", () => {
  it("loads existing jobs from localStorage instead of the samples", () => {
    localStorage.setItem(
      STORAGE_KEYS.jobs,
      JSON.stringify([
        { id: 99, company: "Saved Co", role: "Dev", status: "Applied", dateApplied: "2026-05-05", notes: "" },
      ])
    );

    renderApp("/jobs");
    expect(screen.getByRole("heading", { name: "Saved Co" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Infosys" })).not.toBeInTheDocument();
  });

  it("survives corrupt localStorage instead of crashing", () => {
    localStorage.setItem(STORAGE_KEYS.jobs, "{ not json at all");
    renderApp("/jobs");
    // Falls back to the sample data rather than white-screening
    expect(screen.getByRole("heading", { name: "Infosys" })).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
describe("QuoteBox error path (Day 19)", () => {
  it("shows an error and a retry button when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: false, status: 500 })));

    renderApp("/");
    expect(await screen.findByText(/couldn't load advice/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });
});
