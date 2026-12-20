import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";
const API_URL = RAW_API_URL.replace(/\/+$/, "").endsWith("/api")
  ? RAW_API_URL.replace(/\/+$/, "")
  : `${RAW_API_URL.replace(/\/+$/, "")}/api`;

const fallbackSteps = [
  {
    name: "Emergency Equipment Dispatch",
    avgMinutes: 18,
    slaMinutes: 15,
    status: "Delayed",
  },
  {
    name: "Medicine & Pharmacy Refill",
    avgMinutes: 11,
    slaMinutes: 15,
    status: "Within SLA",
  },
  {
    name: "Lab & Scan Report Turnaround",
    avgMinutes: 19,
    slaMinutes: 20,
    status: "Near SLA",
  },
  {
    name: "Doctor / Specialist Callback",
    avgMinutes: 7,
    slaMinutes: 10,
    status: "Within SLA",
  },
  {
    name: "AI Intent Extraction & Policy Validation",
    avgMinutes: 1,
    slaMinutes: 2,
    status: "Optimal",
  },
];

const Analytics = () => {
  const { token } = useAuth();
  const [steps, setSteps] = useState(fallbackSteps);
  const [loading, setLoading] = useState(true);
  const [bottleneck, setBottleneck] = useState({
    name: "Emergency Equipment Dispatch",
    avg: "18 min avg",
    tip: "Automate reminders and escalate approvals earlier when SLA reaches 75%.",
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_URL}/analytics`, { headers });

        const data = res.data;
        if (Array.isArray(data?.steps) && data.steps.length > 0) {
          setSteps(data.steps);
        }
        if (data?.bottleneck) {
          setBottleneck({
            name: data.bottleneck.name || "Emergency Equipment Dispatch",
            avg: data.bottleneck.avg || "18 min avg",
            tip:
              data.bottleneck.tip ||
              "Automate reminders and escalate approvals earlier when SLA reaches 75%.",
          });
        }
      } catch {
        // Use fallback MedOps analytics if backend route is unavailable
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [token]);

  const maxMinutes = Math.max(
    ...steps.map((s) => Math.max(s.avgMinutes || 0, s.slaMinutes || 0)),
    20
  );

  const totalAvg = (
    steps.reduce((sum, s) => sum + (s.avgMinutes || 0), 0) / steps.length
  ).toFixed(1);
  const delayedCount = steps.filter(
    (s) => (s.avgMinutes || 0) > (s.slaMinutes || 999)
  ).length;
  const complianceRate = Math.round(
    ((steps.length - delayedCount) / steps.length) * 100
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bottleneck Analytics</h1>
          <p className="page-subtitle">
            Average execution time per medical workflow step vs. emergency SLA
            targets.
          </p>
        </div>
      </div>

      {/* Primary Bottleneck Banner */}
      <div className="emergency-banner">
        <div>
          <div className="emergency-title">
            ⚠ Primary Bottleneck Detected: {bottleneck.name} ({bottleneck.avg})
          </div>
          <div className="emergency-desc">{bottleneck.tip}</div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">SLA Compliance</div>
          <div className="stat-value">{complianceRate}%</div>
          <span className="badge badge-success">Target: ≥ 90%</span>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Step Duration</div>
          <div className="stat-value">{totalAvg} min</div>
          <div className="stat-meta">Across {steps.length} tracked steps</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Delayed Stages</div>
          <div className="stat-value">{delayedCount}</div>
          <span
            className={`badge ${
              delayedCount > 0 ? "badge-danger" : "badge-success"
            }`}
          >
            {delayedCount > 0 ? "Needs Escalation" : "All On Track"}
          </span>
        </div>
      </div>

      {/* Horizontal Bar Chart: Average Step Duration vs SLA */}
      <div className="panel" style={{ padding: "1.6rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1.4rem",
          }}
        >
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Average Step Duration (Minutes)
          </h2>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              fontSize: "0.8rem",
              color: "var(--text-muted)",
            }}
          >
            <span>
              <span
                style={{
                  display: "inline-block",
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                  background: "var(--primary)",
                  marginRight: "0.35rem",
                }}
              />
              Avg Duration
            </span>
            <span>
              <span
                style={{
                  display: "inline-block",
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                  background: "#ef4444",
                  marginRight: "0.35rem",
                }}
              />
              SLA Exceeded
            </span>
          </div>
        </div>

        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "2rem",
              color: "var(--text-muted)",
            }}
          >
            Loading analytics...
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
            {steps.map((step) => {
              const avg = step.avgMinutes || 0;
              const sla = step.slaMinutes || 0;
              const isOver = sla > 0 && avg > sla;
              const pct = Math.min((avg / maxMinutes) * 100, 100);
              const slaPct = Math.min((sla / maxMinutes) * 100, 100);

              return (
                <div key={step.name}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.9rem",
                      marginBottom: "0.4rem",
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{step.name}</span>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.84rem" }}>
                      <strong
                        style={{
                          color: isOver ? "#f87171" : "var(--text-main)",
                        }}
                      >
                        {avg} min
                      </strong>{" "}
                      / SLA {sla} min
                    </span>
                  </div>

                  <div
                    style={{
                      position: "relative",
                      height: "14px",
                      background: "var(--bg-input)",
                      border: "1px solid var(--border)",
                      borderRadius: "999px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: isOver
                          ? "linear-gradient(90deg, #ef4444, #f97316)"
                          : "linear-gradient(90deg, #0ea5e9, #14b8a6)",
                        borderRadius: "999px",
                        transition: "width 0.4s ease",
                      }}
                    />
                    {sla > 0 && (
                      <div
                        title={`SLA Limit: ${sla} min`}
                        style={{
                          position: "absolute",
                          top: 0,
                          bottom: 0,
                          left: `${slaPct}%`,
                          width: "2px",
                          background: "#f8fafc",
                          opacity: 0.75,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;