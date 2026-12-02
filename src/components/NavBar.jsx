import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useUserData } from "../hooks/useUserData";
import OnlineIndicator from "./OnlineIndicator";

export default function NavBar() {
  const { user, loading, logout } = useAuth();
  const { profile } = useUserData();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false); // local UI state: mobile menu

  async function handleLogout() {
    if (await logout()) {
      notify("You are logged out. Your data is safe in your account.");
      navigate("/");
    }
  }

  const close = () => setMenuOpen(false);
  const userName = profile?.name || user?.displayName || user?.email || "";

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand" onClick={close}>
          <span aria-hidden="true">🏟️</span> ArenaLog
        </NavLink>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="main-menu">
          {menuOpen ? "✕" : "☰"} <span className="sr-only">Menu</span>
        </button>

        <nav id="main-menu" className={`nav-links ${menuOpen ? "is-open" : ""}`} aria-label="Main">
          <NavLink to="/drills" onClick={close}>Drills</NavLink>
          {user && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
          {user && <NavLink to="/plans" onClick={close}>Plans</NavLink>}
          {user && <NavLink to="/history" onClick={close}>History</NavLink>}
          <NavLink to="/about" onClick={close}>About</NavLink>
          <OnlineIndicator />
          {loading ? null : user ? (
            <>
              <NavLink to="/profile" className="nav-user" onClick={close} title={user.email}>
                <span className="avatar" aria-hidden="true">{userName[0]?.toUpperCase()}</span>
                {userName}
              </NavLink>
              <button className="button small" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <NavLink to="/signup" className="button primary small" onClick={close}>Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
