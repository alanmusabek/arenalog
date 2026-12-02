import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

// The real useAuth reads Redux, which is filled by Firebase; here it is replaced by a fake one.
const auth = { user: null, loading: false };
vi.mock("../src/hooks/useAuth", () => ({ useAuth: () => auth }));
const { default: ProtectedRoute } = await import("../src/components/ProtectedRoute");

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("sends guests to the login page", () => {
    auth.user = null;
    renderAt("/dashboard");
    expect(screen.getByRole("heading", { name: "Login page" })).toBeInTheDocument();
  });

  it("shows the page to a logged-in user", () => {
    auth.user = { uid: "u1", email: "a@b.c" };
    renderAt("/dashboard");
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  });

  it("waits while the session is being restored", () => {
    auth.loading = true;
    renderAt("/dashboard");
    expect(screen.getByRole("status")).toHaveTextContent("Checking your session");
    auth.loading = false;
  });
});
