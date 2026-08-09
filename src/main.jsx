import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./index.css";

/**
 * The entry point. Everything else hangs off this file.
 *
 * Read the nesting from the outside in — each wrapper adds one capability
 * to everything inside it:
 *
 *   StrictMode     dev-only double-render, to surface impure code and bugs
 *   ErrorBoundary  catches render crashes so one bug can't white-screen the app
 *   BrowserRouter  provides the URL + history that Routes/Link/useParams read
 *   ThemeProvider  provides { theme, toggleTheme } to every component below
 *   App            the actual application
 *
 * Order is not arbitrary. ErrorBoundary sits ABOVE the router so it can still
 * render a fallback if routing itself throws, and both providers sit above
 * App because a component can only consume context from an ancestor.
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
