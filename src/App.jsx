import { lazy } from "react";
import { HashRouter, Route, Routes } from "react-router";
import { Provider } from "react-redux";
import { store as defaultStore } from "./app/store";
import { useFirebaseSync } from "./hooks/useFirebaseSync";
import { useNetworkListener } from "./hooks/useOnlineStatus";
import Toasts from "./components/Toasts";
import RootLayout from "./layouts/RootLayout";
import AccountLayout from "./layouts/AccountLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import DrillsPage from "./pages/DrillsPage";
// OfflinePage is not lazy: it must work even when nothing new can be downloaded.
import OfflinePage from "./pages/OfflinePage";

// Lazy loading: these pages are downloaded only when the user opens them.
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const DrillDetailsPage = lazy(() => import("./pages/DrillDetailsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const PlansPage = lazy(() => import("./pages/PlansPage"));
const PlanFormPage = lazy(() => import("./pages/PlanFormPage"));
const TrainingPage = lazy(() => import("./pages/TrainingPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const SessionDetailsPage = lazy(() => import("./pages/SessionDetailsPage"));
const GameFormPage = lazy(() => import("./pages/GameFormPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// Connects Firebase and the browser's online/offline events to the Redux store.
// Rendered once; it shows nothing.
function StoreSync() {
  useFirebaseSync();
  useNetworkListener();
  return null;
}

// `store` can be passed in by tests (a fresh store per test); the app uses the default one.
// HashRouter: URLs look like /#/drills?sport=Gym. GitHub Pages has no server that could
// send index.html for /drills, and the part after # is always handled by the app itself.
export default function App({ store = defaultStore }) {
  return (
    <Provider store={store}>
      <StoreSync />
      <Toasts />
      <HashRouter>
        <Routes>
          <Route element={<RootLayout />}>
            {/* Public pages */}
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
            <Route path="offline" element={<OfflinePage />} />
            <Route path="drills">
              <Route index element={<DrillsPage />} />
              <Route path=":drillId" element={<DrillDetailsPage />} />
            </Route>

            {/* Private pages: guests are redirected to /login */}
            <Route element={<ProtectedRoute />}>
              <Route path="train/:planId" element={<TrainingPage />} />
              <Route element={<AccountLayout />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="plans">
                  <Route index element={<PlansPage />} />
                  <Route path="new" element={<PlanFormPage />} />
                  <Route path=":planId/edit" element={<PlanFormPage />} />
                </Route>
                <Route path="history">
                  <Route index element={<HistoryPage />} />
                  <Route path="new-game" element={<GameFormPage />} />
                  <Route path=":sessionId" element={<SessionDetailsPage />} />
                </Route>
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </Provider>
  );
}
