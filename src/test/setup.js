import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom implements no layout engine, so scrollIntoView simply doesn't exist on
// it. Every real browser has had it for a decade — this is a gap in the test
// environment, not in the app, so we fill it here rather than in JobsPage.
window.HTMLElement.prototype.scrollIntoView = () => {};

// Unmount everything between tests so one test's DOM can't leak into the next.
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});
