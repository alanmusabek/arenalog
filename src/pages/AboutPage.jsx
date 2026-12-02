import { Link } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function AboutPage() {
  useDocumentTitle("About");
  return (
    <article className="prose">
      <h1>About ArenaLog</h1>
      <p>
        ArenaLog is a training tracker for people who play more than one sport. It started as a gym
        progress tracker and grew to cover basketball and football, because most athletes mix
        strength work with skill work on the court or pitch.
      </p>
      <h2>What you can do</h2>
      <ul>
        <li>Browse <Link to="/drills">130 drills</Link> with search, six filters, sorting and paging.</li>
        <li>Create, edit and delete your own training plans.</li>
        <li>Run a plan as a live session and log sets, made shots or minutes for every drill.</li>
        <li>Log basketball and football games with your personal stats.</li>
        <li>See personal records, shooting accuracy, minutes per sport and weekly activity on the dashboard.</li>
        <li>Install the app and keep using it offline — changes sync when you are back online.</li>
      </ul>
      <h2>How it is built</h2>
      <ul>
        <li>React 19 + React Router 7 (nested routes, lazy-loaded pages, protected routes)</li>
        <li>Firebase Authentication and Cloud Firestore (private data per user, protected by security rules)</li>
        <li>A fake REST API for the drill catalog with server-side search, filters, sorting and pagination</li>
        <li>Redux Toolkit for global state (slices, async thunks, memoized selectors) and custom hooks for all data and business logic</li>
        <li>A hand-written service worker for the installable, offline-ready PWA</li>
      </ul>
    </article>
  );
}
