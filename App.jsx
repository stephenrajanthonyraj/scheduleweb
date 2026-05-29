// App.jsx
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Toaster } from "sonner";
import "./App.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CalendarPage from "./pages/CalendarPage";
import Tasks from "./pages/Tasks";
import ProgressPage from "./pages/ProgressPage";
import Settings from "./pages/Settings";
import Shell from "./components/Shell";
// import ProtectedRoute from "./components/ProtectedRoute";

function Protected() {
  const { user } = useAuth();

  if (user === null) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          color: "var(--muted)",
        }}
      >
        <div data-testid="auth-loading">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

function PublicOnly({ children }) {
  const { user } = useAuth();

  if (!user && user !== null) {
    // not yet checking, or checked and not logged in
    return children;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }

  // still checking auth; don’t render anything
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors duration={2500} closeButtons />
        <Routes>
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

          <Route element={<Protected />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {/* <Route
  path="/"
  element={
    <ProtectedRoute>
      <Shell><OverviewPage /></Shell>
    </ProtectedRoute>
  }
/> */}
      </BrowserRouter>
    </AuthProvider>
  );
}