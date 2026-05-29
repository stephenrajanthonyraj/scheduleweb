// pages/ProgressPage.jsx
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from "react";
import { progressApi } from "../api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";

const PRIORITY_COLORS = {
  urgent: "#c96565",
  high: "#d9a566",
  medium: "#b8a356",
  low: "#2d5f4e",
};

export default function ProgressPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await progressApi.get();
      setStats(data);
    } catch (err) {
      console.error("Failed to load progress stats:", err);
      setError("Failed to load progress data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [loadStats]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="content d-flex flex-column align-items-center justify-content-center min-vh-100">
        <div className="text-center">
          <h3>Unable to load progress</h3>
          <p className="text-muted-custom mb-4">Please try refreshing the page.</p>
          <button
            className="btn btn-primary"
            onClick={loadStats}
            data-testid="retry-progress-btn"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const rate = stats.tasks?.completion_rate ?? 0;

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="page-title">Progress</h1>
          <div className="page-sub">Your rhythm, visualised</div>
        </div>
      </div>

      <div className="content">
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div
              className="pcard"
              style={{ height: "100%" }}
              data-testid="progress-completion-card"
            >
              <div className="stat-label">Completion rate</div>
              <div style={{ height: 180, margin: "-10px 0" }}>
                <ResponsiveContainer>
                  <RadialBarChart
                    innerRadius="70%"
                    outerRadius="100%"
                    data={[{ name: "rate", value: rate, fill: "#b8543a" }]}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <PolarAngleAxis
                      type="number"
                      domain={[0, 100]}
                      angleAxisId={0}
                      tick={false}
                    />
                    <RadialBar
                      background={{ fill: "#f2ebe0" }}
                      dataKey="value"
                      cornerRadius={999}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ textAlign: "center", marginTop: -10 }}>
                <div
                  className="font-display"
                  style={{ fontSize: 40, color: "var(--ink)" }}
                >
                  {Math.round(rate)}%
                </div>
                <div
                  className="text-muted-custom"
                  style={{ fontSize: 13 }}
                >
                  {stats.tasks?.completed ?? 0} of {stats.tasks?.total ?? 0} tasks complete
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="pcard"
              style={{ height: "100%" }}
              data-testid="progress-streak-card"
            >
              <div className="stat-label">Current streak</div>
              <div
                className="font-display"
                style={{
                  fontSize: 64,
                  color: "var(--terra)",
                  marginTop: 12,
                }}
              >
                {stats.streak ?? 0}
                <span style={{ fontSize: 24, color: "var(--muted)" }}> days</span>
              </div>
              <p
                className="text-muted-custom"
                style={{ marginTop: 8 }}
              >
                {stats.streak > 0
                  ? "Keep the momentum going."
                  : "Complete a task today to start your streak."}
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="pcard"
              style={{ height: "100%" }}
              data-testid="progress-events-card"
            >
              <div className="stat-label">Events</div>
              <div
                className="font-display"
                style={{
                  fontSize: 44,
                  color: "var(--ink)",
                  marginTop: 12,
                }}
              >
                {stats.events?.total ?? 0}
              </div>
              <p className="text-muted-custom">
                {stats.events?.upcoming ?? 0} upcoming ·{" "}
                {stats.events?.total - (stats.events?.upcoming ?? 0)} past
              </p>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-lg-7">
            <div
              className="pcard"
              data-testid="progress-weekly-chart"
            >
              <h3
                className="font-display"
                style={{ fontSize: 20, marginBottom: 16 }}
              >
                Last 7 days
              </h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={stats.weekly ?? []}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ece2d2"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#7b6f66"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#7b6f66"
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e8ddce",
                        fontFamily: "Plus Jakarta Sans",
                      }}
                      cursor={{ fill: "#f2ebe0" }}
                    />
                    <Bar
                      dataKey="completed"
                      fill="#b8543a"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div
              className="pcard"
              data-testid="progress-priority-card"
            >
              <h3
                className="font-display"
                style={{ fontSize: 20, marginBottom: 16 }}
              >
                By priority
              </h3>
              {Object.entries(stats.by_priority ?? {}).map(([priority, data]) => {
                const total = data.total ?? 0;
                const completed = data.completed ?? 0;
                const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                return (
                  <div key={priority} style={{ marginBottom: 16 }}>
                    <div
                      className="d-flex justify-content-between"
                      style={{ fontSize: 13 }}
                    >
                      <span
                        style={{
                          textTransform: "capitalize",
                          fontWeight: 600,
                        }}
                      >
                        {priority}
                      </span>
                      <span className="text-muted-custom">
                        {completed}/{total} · {pct}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        background: "#f2ebe0",
                        borderRadius: 999,
                        marginTop: 6,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background:
                            PRIORITY_COLORS[priority] || "#7b6f66",
                          borderRadius: 999,
                          transition: "width 0.6s",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}