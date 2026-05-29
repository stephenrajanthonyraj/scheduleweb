//pages/Login.jsx
/* eslint-disable no-unused-vars */
import { useState , setUser } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { authApi, formatApiError } from "../api";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please fill in both email and password.");
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.ok) {
      toast.success("Welcome back!");
      nav("/", { replace: true });
    } else {
      toast.error(res.error || "Login failed");
    }
  };

//   const handleLogin = async (credentials) => {
//   try {
//     const res = await authApi.login(credentials);  // this should set cookie
//     // then update global context
//     setUser(res.data.user);                         // or however your context works
//   } catch (e) {
//     toast.error(formatApiError(e.response?.data?.detail));
//   }
// };

  return (
    <div className="auth-wrap" data-testid="login-page">
      <section className="auth-hero">
        <div className="auth-hero-content">
          <div
            style={{
              fontFamily: "Fraunces, serif",
              fontSize: 22,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            Itinerary<span style={{ color: "var(--amber)" }}>.</span>
          </div>
          <h1 className="auth-title" style={{ marginTop: 80 }}>
            Shape your day,
            <br />
            <em>on purpose.</em>
          </h1>
          <div className="auth-bullets">
            <div>
              <span className="dot">◆</span> Plan events with popup reminders
            </div>
            <div>
              <span className="dot">◆</span> Triage tasks by urgent priority
            </div>
            <div>
              <span className="dot">◆</span> Watch progress stack up each week
            </div>
            <div>
              <span className="dot">◆</span> Export to Google / Apple / Outlook
            </div>
          </div>
        </div>
        <div
          style={{
            color: "#8b7e73",
            fontSize: 12,
            position: "relative",
            zIndex: 1,
          }}
        >
          © {new Date().getFullYear()} Itinerary
        </div>
      </section>

      <section className="auth-form">
        <div>
          <h2
            className="font-display"
            style={{ fontSize: 36, marginBottom: 4 }}
          >
            Sign in
          </h2>
          <p
            className="text-muted-custom"
            style={{ marginBottom: 32 }}
          >
            No account yet?{" "}
            <Link
              to="/register"
              className="link-terra"
              data-testid="link-to-register"
            >
              Create one
            </Link>
          </p>

          <form onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={email}
                required
                data-testid="login-email-input"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>
            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                required
                data-testid="login-password-input"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
              data-testid="login-submit-btn"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div
            className="mt-4"
            style={{ fontSize: 12, color: "var(--muted)" }}
          >
            Try demo: <code>admin@itinerary.app</code> / <code>Admin123!</code>
          </div>
        </div>
      </section>
    </div>
  );
}