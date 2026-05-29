// components/Shell.jsx
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  TrendingUp,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true, testid: "nav-overview" },
  { to: "/calendar", label: "Calendar", icon: Calendar, testid: "nav-calendar" },
  { to: "/tasks", label: "Tasks", icon: CheckSquare, testid: "nav-tasks" },
  { to: "/progress", label: "Progress", icon: TrendingUp, testid: "nav-progress" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, testid: "nav-settings" },
];

export default function Shell({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const initials = (user?.name || user?.email || "U")
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      nav("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="app-shell" data-testid="app-shell">
      <aside className="sidebar" data-testid="sidebar">
        <div className="sidebar-brand">
          Itinerary<span className="sidebar-brand-dot">.</span>
        </div>
        <div className="sidebar-tag">time, intentional</div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                data-testid={it.testid}
                aria-current={it.to === "/" ? "page" : undefined}
              >
                <Icon size={17} aria-hidden />
                <span>{it.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" data-testid="sidebar-user">
            <div className="avatar" aria-label={`User avatar for ${user?.name || "you"}`}>
              {initials}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13,
                  color: "#fff",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.name || "You"}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "#8b7e73",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.email}
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Log out"
              data-testid="logout-btn"
              aria-label="Log out"
              style={{
                background: "transparent",
                border: "none",
                color: "#c9bfb3",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <LogOut size={16} aria-hidden />
            </button>
          </div>
        </div>
      </aside>

      <main className="main" role="main">
        {children}
      </main>
    </div>
  );
}