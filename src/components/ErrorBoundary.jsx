import { Component } from "react";

/**
 * ErrorBoundary — Day 36.
 *
 * This is the ONE thing in modern React that still has to be a class
 * component. There is no useErrorBoundary hook; the two lifecycle methods
 * below have no hook equivalent, so a class it stays.
 *
 * Without a boundary, one crash anywhere in the tree unmounts the ENTIRE app
 * and the user is left staring at a white page. With one, the crash is
 * contained and you can show something human instead.
 *
 * What it catches: errors thrown while rendering, in lifecycle methods, and
 * in constructors of the tree below it.
 * What it does NOT catch: event handlers (use try/catch), async code,
 * server rendering, and errors thrown in the boundary itself.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  // Called during the render phase after a child throws. It must be pure and
  // its return value is merged into state — which flips us to the fallback UI.
  static getDerivedStateFromError(error) {
    return { error };
  }

  // Called during the commit phase. This is the side-effect slot: log to the
  // console in development, or ship to Sentry/LogRocket in production.
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo.componentStack);
  }

  handleReset = () => {
    // Clearing the error re-renders children and gives the app another go.
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="container page">
          <div className="crash">
            <h1 className="crash__title">Something broke</h1>
            <p className="crash__text">
              The app hit an unexpected error. Your saved applications are safe
              in local storage.
            </p>
            <pre className="crash__detail">{this.state.error.message}</pre>
            <button type="button" className="btn btn--primary" onClick={this.handleReset}>
              Try again
            </button>
          </div>
        </div>
      );
    }

    // No error: render the app exactly as if this component weren't here.
    return this.props.children;
  }
}

export default ErrorBoundary;
