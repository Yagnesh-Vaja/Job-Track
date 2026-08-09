/**
 * SearchBar — Day 16.
 *
 * Note what this component does NOT have: any state of its own. The search
 * text lives in JobsPage, because JobsPage is what needs it to filter.
 * SearchBar just displays the value and reports changes upward — the
 * "controlled component" idea applied to a component instead of an <input>.
 *
 * The big Day 16 lesson: DERIVED STATE. Do not keep a `filteredJobs` array
 * in state alongside `jobs`. Two copies of the same truth drift apart.
 * Calculate the filtered list during render, from jobs + query.
 */
function SearchBar({ value, onChange, resultCount }) {
  return (
    <div className="searchbar">
      <label className="sr-only" htmlFor="search">Search applications</label>
      <span className="searchbar__icon" aria-hidden="true">⌕</span>

      <input
        id="search"
        type="search"
        className="searchbar__input"
        placeholder="Search by company or role…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />

      {/* Only show the count once the user has actually typed something */}
      {value && (
        <span className="searchbar__count">
          {resultCount} {resultCount === 1 ? "match" : "matches"}
        </span>
      )}
    </div>
  );
}

export default SearchBar;
