import { STATUSES } from "../constants";

/**
 * FilterButtons — Day 17.
 *
 * "All" plus one button per status. The active one is highlighted, and the
 * count next to each label is computed by the parent from the SEARCH-filtered
 * list — so the numbers always tell you what you'd actually get if you
 * clicked, rather than a count of the whole database.
 */
function FilterButtons({ active, onChange, counts }) {
  // Spread the shared constant instead of retyping the four statuses.
  const options = ["All", ...STATUSES];

  return (
    <div className="filters" role="group" aria-label="Filter by status">
      {options.map((option) => {
        const isActive = option === active;
        return (
          <button
            key={option}
            type="button"
            className={isActive ? "filter filter--active" : "filter"}
            onClick={() => onChange(option)}
            // Tells assistive tech which button is the current selection
            aria-pressed={isActive}
          >
            {option}
            <span className="filter__count">{counts[option] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}

export default FilterButtons;
