// App is the ROOT component — the top of the tree.
// main.jsx renders <App />, and App decides what the rest of the page is.
import Navbar from "./components/Navbar";

function App() {
  return (
    // <> </> is a "Fragment": a wrapper that groups elements without
    // adding a pointless extra <div> to the real HTML.
    <>
      <Navbar />

      <main className="page">
        <div className="container">
          <h1 className="page__title">Your applications</h1>
          <p className="page__subtitle">
            Job cards land here on Day 2 — one per company you apply to.
          </p>
        </div>
      </main>
    </>
  );
}

export default App;
