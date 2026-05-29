// pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      toast.error("Name is required.");
      return;
    }
    if (!trimmedEmail) {
      toast.error("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const res = await register(trimmedName, trimmedEmail, password);
    setLoading(false);

    if (res.ok) {
      toast.success("Account created. Welcome!");
      nav("/", { replace: true });
    } else {
      toast.error(res.error || "Registration failed");
    }
  };

  return (
    <div className="auth-wrap" data-testid="register-page">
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
            Schedulr<span style={{ color: "var(--amber)" }}>.</span>
          </div>
          <h1
            className="auth-title"
            style={{ marginTop: 80 }}
          >
            Begin the
            <br />
            <em>intentional</em> week.
          </h1>
          <div className="auth-bullets">
            <div>
              <span className="dot">◆</span> Free forever, no card required
            </div>
            <div>
              <span className="dot">◆</span> Email reminders that land on time
            </div>
            <div>
              <span className="dot">◆</span> Progress stats that keep you honest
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
          © {new Date().getFullYear()} Schedulr
        </div>
      </section>

      <section className="auth-form">
        <div>
          <h2
            className="font-display"
            style={{ fontSize: 36, marginBottom: 4 }}
          >
            Create account
          </h2>
          <p
            className="text-muted-custom"
            style={{ marginBottom: 32 }}
          >
            Already have one?{" "}
            <Link
              to="/login"
              className="link-terra"
              data-testid="link-to-login"
            >
              Sign in
            </Link>
          </p>

          <form onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="register-name">
                Full name
              </label>
              <input
                id="register-name"
                className="form-control"
                value={name}
                required
                maxLength={80}
                data-testid="register-name-input"
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Morrison"
                disabled={loading}
              />
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="register-email">
                Email
              </label>
              <input
                id="register-email"
                type="email"
                className="form-control"
                value={email}
                required
                data-testid="register-email-input"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="register-password">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                className="form-control"
                value={password}
                required
                minLength={6}
                data-testid="register-password-input"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
              data-testid="register-submit-btn"
            >
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}