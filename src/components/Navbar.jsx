import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

/**
 * Navbar — grew across the whole project:
 *   Day 1  plain <a> links
 *   Day 13 the job counter, lifted up from App
 *   Day 23 <a> became <NavLink> (client-side routing, active styling)
 *   Day 27 the dark-mode toggle, read straight from Context
 */
function Navbar({ jobCount }) {
  // No `theme` prop is passed to Navbar from anywhere. It reaches in and
  // takes it from the Provider — that is the whole point of Context.
  const { theme, toggleTheme } = useTheme();

  // NavLink hands its className a { isActive } object and styles the link
  // for the route you're currently on. <a> could never do this.
  const linkClass = ({ isActive }) =>
    isActive ? "navbar__link navbar__link--active" : "navbar__link";

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <NavLink to="/" className="navbar__logo">
          Job<span>Track</span>
        </NavLink>

        <ul className="navbar__links">
          {/* `end` = only match "/" exactly, otherwise Dashboard would stay
              highlighted on /jobs and /stats too, since every path starts with "/" */}
          <li>
            <NavLink to="/" end className={linkClass}>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/jobs" className={linkClass}>
              Jobs
            </NavLink>
          </li>
          <li>
            <NavLink to="/stats" className={linkClass}>
              Stats
            </NavLink>
          </li>
        </ul>

        <div className="navbar__right">
          <span className="navbar__count">
            {/* Ternary for the plural. 1 application / 8 applications. */}
            {jobCount} {jobCount === 1 ? "application" : "applications"}
          </span>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            // Screen readers announce this; the emoji alone means nothing to them.
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
