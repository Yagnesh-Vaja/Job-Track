import { useMemo } from "react";
import { STATUSES } from "../constants";

/**
 * StatsPage — Day 29, and the lazy-loaded route from Day 36.
 *
 * No chart library. Each bar is a <div> whose width is a percentage computed
 * from the data. Real charts are exactly this idea plus maths — building one
 * by hand once teaches more than importing Recharts ever will.
 */
function StatsPage({ jobs }) {
  const stats = useMemo(() => {
    const total = jobs.length;

    const rows = STATUSES.map((status) => {
      const count = jobs.filter((job) => job.status === status).length;
      return {
        status,
        count,
        // Guard the divide-by-zero: with no jobs, 0/0 is NaN and
        // width: "NaN%" silently renders nothing.
        percent: total === 0 ? 0 : Math.round((count / total) * 100),
      };
    });

    const offers = rows.find((row) => row.status === "Offer")?.count ?? 0;
    const interviews = rows.find((row) => row.status === "Interview")?.count ?? 0;

    return {
      total,
      rows,
      // A genuinely useful number: how many applications turned into a
      // conversation of any kind.
      responseRate: total === 0 ? 0 : Math.round(((offers + interviews) / total) * 100),
    };
  }, [jobs]);

  return (
    <div className="page">
      <div className="container container--narrow">
        <header className="page__header">
          <div>
            <h1 className="page__title">Stats</h1>
            <p className="page__subtitle">
              Where your {stats.total} {stats.total === 1 ? "application" : "applications"} stand.
            </p>
          </div>
        </header>

        <div className="panel">
          <div className="stat-row stat-row--two">
            <div className="stat">
              <span className="stat__value">{stats.total}</span>
              <span className="stat__label">Total applications</span>
            </div>
            <div className="stat">
              <span className="stat__value">{stats.responseRate}%</span>
              <span className="stat__label">Reached interview or offer</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <h2 className="section__title">Breakdown by status</h2>

          {stats.total === 0 ? (
            <p className="empty__text">Add some applications to see your stats.</p>
          ) : (
            <ul className="bars">
              {stats.rows.map((row) => (
                <li className="bar" key={row.status}>
                  <div className="bar__head">
                    <span className="bar__label">{row.status}</span>
                    <span className="bar__value">
                      {row.count} · {row.percent}%
                    </span>
                  </div>
                  <div
                    className="bar__track"
                    // ARIA turns a decorative div into something a screen
                    // reader can actually announce as a meter.
                    role="meter"
                    aria-valuenow={row.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${row.status}: ${row.count} applications`}
                  >
                    {/* Day 29 — dynamic inline styles. In JSX, `style` takes an
                        OBJECT with camelCased keys, not a CSS string:
                        style={{ width: "40%" }}, not style="width:40%".
                        The outer braces are "start JS", the inner ones the object. */}
                    <div
                      className={`bar__fill bar__fill--${row.status.toLowerCase()}`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatsPage;
