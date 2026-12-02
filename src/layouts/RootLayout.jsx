import { Suspense } from "react";
import { Outlet } from "react-router";
import NavBar from "../components/NavBar";
import OfflineBanner from "../components/OfflineBanner";
import UpdateBanner from "../components/UpdateBanner";
import Spinner from "../components/Spinner";

// The shared layout of every page: navigation, banners, the page itself and the footer.
// <Suspense> shows a spinner while a lazy-loaded page is being downloaded.
export default function RootLayout() {
  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      <NavBar />
      <OfflineBanner />
      <UpdateBanner />
      <main id="main" className="container page">
        <Suspense fallback={<Spinner label="Loading page…" />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="footer">
        <div className="container row between">
          <span>🏟️ ArenaLog — Gym · Basketball · Football</span>
          <span className="muted">React end-term project</span>
        </div>
      </footer>
    </div>
  );
}
