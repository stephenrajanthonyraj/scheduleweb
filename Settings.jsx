// pages/Settings.jsx
import { useAuth } from "../context/AuthContext";
import { integrationsApi, formatApiError } from "../api";
import { toast } from "sonner";
import { Download, Mail, Calendar as CalIcon } from "lucide-react";

export default function Settings() {
  const { user, logout } = useAuth();

  const sendTestEmail = async () => {
    try {
      const { data } = await integrationsApi.testEmail();
      if (data.status === "sent") {
        toast.success("Test email sent!");
      } else if (data.status === "mocked") {
        toast.info("No Resend key set — logged to server console (mock mode).");
      } else {
        toast.error(data.error || "Could not send email");
      }
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || e.message);
    }
  };

  const handleIcsDownload = () => {
    const url = integrationsApi.icsUrl();
    const link = document.createElement("a");
    link.href = url;
    link.download = `calendar-${new Date().toISOString().slice(0, 10)}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
    }
  };

  if (!user) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="page-title">Settings</h1>
          <div className="page-sub">Integrations, account, preferences</div>
        </div>
      </div>

      <div className="content">
        <div className="row g-3">
          <div className="col-md-6">
            <div
              className="pcard"
              data-testid="settings-account-card"
            >
              <h3
                className="font-display"
                style={{ fontSize: 20 }}
              >
                Account
              </h3>
              <div className="divider-soft" />
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                Name
              </div>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 12,
                }}
              >
                {user.name || "No name set"}
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                Email
              </div>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 12,
                }}
              >
                {user.email || "No email set"}
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                Role
              </div>
              <div style={{ fontWeight: 600 }}>
                {user.role || "User"}
              </div>
              <div className="mt-4">
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleLogout}
                  data-testid="logout-btn"
                >
                  Log out
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div
              className="pcard"
              data-testid="settings-integrations-card"
            >
              <h3
                className="font-display"
                style={{ fontSize: 20 }}
              >
                Integrations
              </h3>
              <div className="divider-soft" />

              <IntegrationRow
                icon={<CalIcon size={18} />}
                title="Calendar export (.ics)"
                description="Download your events and import to Google, Apple, or Outlook calendar."
                action={
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={handleIcsDownload}
                    data-testid="download-ics-btn"
                  >
                    <Download size={14} style={{ marginRight: 4 }} /> Download .ics
                  </button>
                }
              />

              <IntegrationRow
                icon={<Mail size={18} />}
                title="Email reminders (Resend)"
                description="Automated reminder emails before your events. Toggle per‑event when creating."
                action={
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={sendTestEmail}
                    data-testid="send-test-email-btn"
                  >
                    Send test
                  </button>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IntegrationRow({ icon, title, description, action }) {
  return (
    <div
      className="d-flex align-items-start gap-3 py-3"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: "var(--cream-2)",
          display: "grid",
          placeItems: "center",
          color: "var(--terra)",
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div
          style={{
            fontSize: 13,
            color: "var(--muted)",
          }}
        >
          {description}
        </div>
      </div>
      <div>{action}</div>
    </div>
  );
}