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

const bloodInventory = [
  { group: "O−", units: 4, status: "Critical" },
  { group: "O+", units: 28, status: "Healthy" },
  { group: "A−", units: 6, status: "Low" },
  { group: "A+", units: 22, status: "Healthy" },
  { group: "B−", units: 5, status: "Low" },
  { group: "B+", units: 31, status: "Healthy" },
  { group: "AB−", units: 3, status: "Critical" },
  { group: "AB+", units: 14, status: "Healthy" },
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

  const exportCSVReport = () => {
    const headers = ["Workflow Step", "Avg Duration (min)", "SLA Limit (min)", "Status"];
    const rows = steps.map((s) => {
      const status =
        (s.avgMinutes || 0) > (s.slaMinutes || 999)
          ? "Delayed"
          : "Within SLA";
      return [`"${s.name}"`, s.avgMinutes || 0, s.slaMinutes || 0, status].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MedOps_SLA_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bottleneck Analytics &amp; Readiness</h1>
          <p className="page-subtitle">
            Average execution time per medical workflow step vs. emergency SLA
            targets, plus live Blood Bank &amp; Oxygen reserve status.
          </p>
        </div>
        <div className="header-actions">
          <button onClick={exportCSVReport} className="btn btn-primary">
            ⬇ Export SLA Report (CSV)
          </button>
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
          <div className="stat-label">Oxygen Reserve</div>
          <div className="stat-value">42 hrs</div>
          <span className="badge badge-success">Liquid Tank: 78%</span>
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
      <div className="panel" style={{ padding: "1.6rem", marginBottom: "1.8rem" }}>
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
                  background: "var(--danger)",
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
                          ? "var(--danger)"
                          : "var(--primary)",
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

      {/* Blood Bank Live Inventory Panel */}
      <div className="panel" style={{ padding: "1.6rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "1.2rem",
          }}
        >
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Live Blood Bank Reserve
          </h2>
          <span className="badge badge-danger" style={{ marginTop: 0 }}>
            2 Critical Groups (O−, AB−)
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "0.9rem",
          }}
        >
          {bloodInventory.map((b) => (
            <div
              key={b.group}
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "1rem",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{b.group}</div>
              <div
                style={{
                  fontSize: "0.9rem",
                  color: "var(--text-secondary)",
                  margin: "0.2rem 0",
                }}
              >
                {b.units} units
              </div>
              <span
                className={`badge ${
                  b.status === "Critical"
                    ? "badge-danger"
                    : b.status === "Low"
                    ? "badge-warning"
                    : "badge-success"
                }`}
                style={{ marginTop: "0.3rem" }}
              >
                {b.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;