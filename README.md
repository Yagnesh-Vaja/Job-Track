# JobTrack — Job Application Tracker

A React app for tracking every job you apply to: add applications, move them
through a status pipeline, search and filter them, and see where you stand.
Everything is saved in the browser, so nothing is lost on refresh.

Built over 42 days as a structured way to learn React properly — not by
following a tutorial, but by building one app and adding one concept at a time.

**Live demo:** _add your Vercel URL here after Day 40_

---

## Learning documents

This repo is also the record of how the app was built, one concept at a time.

| Document | What it is |
| --- | --- |
| [`docs/build-plan.html`](docs/build-plan.html) | The original 42-day plan — what to build each day and which concept it teaches. |
| [`docs/complete-guide.html`](docs/complete-guide.html) | The companion explanation: ~71,000 words covering all of Day 0–42, with the real code from this repo, the traps each day, and a self-test question. |

Both are self-contained HTML — clone the repo, open either file in a browser,
no build step and no internet needed.

---

## Screenshots

| Light | Dark |
| --- | --- |
| _add `docs/light.png`_ | _add `docs/dark.png`_ |

---

## Features

- **Full CRUD** — add, edit and delete applications through a validated form
- **Status pipeline** — click a card's badge to cycle Applied → Interview → Offer → Rejected
- **Live search** — filter by company or role as you type, case-insensitive
- **Status filters** — combine with search; each button shows a live count
- **Persistence** — everything is mirrored to `localStorage` and survives refresh
- **Five routes** — Dashboard, All Jobs, Job Details (`/jobs/:id`), Stats, and a 404
- **Dark mode** — toggled from anywhere via Context, remembered between visits
- **Live API widget** — advice fetched from a public API with real loading, error and retry states
- **Stats page** — status breakdown as hand-built bars, no chart library
- **Responsive** — works from 360px phones to desktop
- **Resilient** — an ErrorBoundary catches render crashes instead of white-screening

---

## Tech stack

| | |
| --- | --- |
| **UI** | React 19 |
| **Build tool** | Vite |
| **Routing** | react-router-dom v7 |
| **Styling** | Plain CSS with custom properties — no UI library |
| **State** | `useReducer` + Context API |
| **Storage** | `localStorage` via a custom hook |
| **Deployment** | Vercel |

Styling is deliberately hand-written. Writing your own CSS teaches layout in a
way that importing a component library does not.

---

## React concepts demonstrated

| Concept | Where to look |
| --- | --- |
| Components, props, JSX | `components/JobCard.jsx` |
| Lists, keys | `components/JobList.jsx` |
| Conditional rendering | `components/QuoteBox.jsx`, `JobList.jsx` |
| `useState`, controlled forms | `components/AddJobForm.jsx` |
| Lifting state up | `App.jsx` → pages → components |
| `useEffect` + dependency arrays | `App.jsx`, `hooks/useFetch.js` |
| Derived state (not stored state) | `pages/JobsPage.jsx` |
| `fetch` + loading/error/data | `hooks/useFetch.js` |
| `useRef` (focus + scroll) | `AddJobForm.jsx`, `JobsPage.jsx` |
| Routing, dynamic params | `App.jsx`, `pages/JobDetails.jsx` |
| Context API | `context/ThemeContext.jsx` |
| `useReducer` | `reducers/jobsReducer.js` |
| Custom hooks | `hooks/useLocalStorage.js`, `hooks/useFetch.js` |
| `memo` / `useCallback` / `useMemo` | `JobCard.jsx`, `App.jsx`, `JobsPage.jsx` |
| Code splitting (`lazy` + `Suspense`) | `App.jsx` |
| Error boundaries | `components/ErrorBoundary.jsx` |

---

## Project structure

```
src/
├── components/          reusable UI pieces
│   ├── Navbar.jsx
│   ├── JobCard.jsx          memoized
│   ├── JobList.jsx
│   ├── AddJobForm.jsx       controlled inputs + validation
│   ├── SearchBar.jsx
│   ├── FilterButtons.jsx
│   ├── QuoteBox.jsx
│   └── ErrorBoundary.jsx    the one required class component
├── pages/               one file per route
│   ├── Dashboard.jsx
│   ├── JobsPage.jsx
│   ├── JobDetails.jsx
│   ├── StatsPage.jsx        lazy-loaded
│   └── NotFound.jsx
├── hooks/
│   ├── useLocalStorage.js
│   └── useFetch.js
├── context/
│   └── ThemeContext.jsx
├── reducers/
│   └── jobsReducer.js       pure (state, action) => newState
├── data/
│   └── sampleJobs.js
├── utils/
│   ├── date.js              timezone-safe date formatting
│   └── validateJob.js       one rule set, shared by both forms
├── test/
│   ├── app.test.jsx         27 tests covering every phase
│   └── setup.js
├── constants.js
├── App.jsx
├── main.jsx
└── index.css
```

Outside `src/`: `docs/` holds the two learning documents, and `vercel.json`
adds the SPA rewrite so deep links like `/jobs/123` survive a refresh.

---

## The data shape

Everything in the app revolves around this one object:

```js
{
  id: 1723180800000,        // Date.now() — unique and sortable
  company: "Infosys",
  role: "React Developer",
  status: "Applied",        // Applied | Interview | Offer | Rejected
  dateApplied: "2026-08-09",
  notes: "Referred by college senior"
}
```

---

## Run it locally

```bash
git clone https://github.com/Yagnesh-Vaja/Job-Track.git
cd Job-Track
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # production build into dist/
npm run preview      # serve the production build locally
npm run lint         # oxlint
npm test             # run the test suite once
npm run test:watch   # re-run tests as you edit
```

---

## Notes on a few decisions

**Why `useReducer` and not just `useState`?**
Five different operations all transform the same array, each of which must stay
immutable. A reducer moves that logic out of the component into one pure,
testable function — and it's how Redux works, so it transfers directly.

**Why Context for theme but props for jobs?**
Theme is needed at every depth and changes rarely: the textbook Context case.
Jobs flow down two levels at most, so props keep the data flow visible and
avoid re-rendering the whole tree on every keystroke.

**Why no chart library on the Stats page?**
Each bar is a `<div>` with a percentage width. That's all a bar chart is, and
building it by hand once is worth more than importing one.

**Why hand-written CSS?**
Custom properties make dark mode a ten-line change instead of a rewrite. That
only becomes obvious once you've done it yourself.

---

## License

MIT — use it, fork it, learn from it.
