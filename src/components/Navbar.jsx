/**
 * Navbar — the top bar of the app.
 *
 * Day 1 concept: this is a COMPONENT. A component is just a JavaScript
 * function whose name starts with a Capital letter and which returns JSX
 * (the HTML-looking markup below). React calls this function and turns
 * whatever it returns into real DOM elements on the page.
 *
 * The links are plain <a> tags for now — on Day 23 they become react-router
 * <Link> elements so clicking them doesn't reload the whole page.
 */
function Navbar() {
  return (
    // A component must return ONE parent element. Everything lives inside <nav>.
    <nav className="navbar">
      <div className="container navbar__inner">
        {/* className, not class — `class` is a reserved word in JavaScript */}
        <div className="navbar__logo">
          Job<span>Track</span>
        </div>

        <ul className="navbar__links">
          <li>
            <a className="navbar__link" href="#dashboard">
              Dashboard
            </a>
          </li>
          <li>
            <a className="navbar__link" href="#jobs">
              Jobs
            </a>
          </li>
          <li>
            <a className="navbar__link" href="#stats">
              Stats
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
}

// `export default` = "this file's main export is Navbar".
// That's what lets App.jsx write:  import Navbar from "./components/Navbar";
export default Navbar;
