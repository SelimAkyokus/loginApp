import { LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";

export function Dashboard() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <nav className="topbar">
        <div className="topbar-brand">
          <ShieldCheck size={24} aria-hidden="true" />
          <span>Secure Login</span>
        </div>
        <button className="secondary-button" onClick={handleLogout} disabled={isLoggingOut}>
          <LogOut size={18} aria-hidden="true" />
          {isLoggingOut ? "Signing out..." : "Sign out"}
        </button>
      </nav>

      <section className="dashboard-content">
        <p className="eyebrow">Authenticated session</p>
        <h1>You are signed in.</h1>
        <p className="dashboard-lead">
          Your account is protected by a server-side session stored in an HTTP-only cookie.
        </p>

        <div className="account-card">
          <span>Account email</span>
          <strong>{user.email}</strong>
        </div>
      </section>
    </main>
  );
}
