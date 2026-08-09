import { Link } from "react-router-dom";

/**
 * NotFound — Day 23. Rendered by the catch-all route <Route path="*" />.
 *
 * "*" matches anything no earlier route claimed. Its position in the list
 * doesn't matter in react-router v6+ — the router ranks routes by
 * specificity, so "*" always loses to a real match and only wins when
 * nothing else does.
 */
function NotFound() {
  return (
    <div className="page">
      <div className="container container--narrow">
        <div className="empty">
          <p className="empty__code">404</p>
          <p className="empty__title">Page not found</p>
          <p className="empty__text">
            That route doesn&apos;t exist in JobTrack.
          </p>
          <Link className="btn btn--primary" to="/">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
