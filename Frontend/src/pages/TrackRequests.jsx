import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";
const API_URL = RAW_API_URL.replace(/\/+$/, "").endsWith("/api")
  ? RAW_API_URL.replace(/\/+$/, "")
  : `${RAW_API_URL.replace(/\/+$/, "")}/api`;

const STAGES = [
  "Submitted",
  "Under Review",
  "Approved / Replied",
  "Completed",
];

const getStageIndex = (status = "") => {
  const s = status.toLowerCase();
  if (s.includes("reject")) return -1;
  if (s.includes("complete") || s.includes("confirm") || s.includes("done"))
    return 3;
  if (s.includes("approv") || s.includes("repl")) return 2;
  if (
    s.includes("review") ||
    s.includes("pending") ||
    s.includes("escalat") ||
    s.includes("progress")
  )
    return 1;
  return 0;
};

const TrackRequests = () => {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.get(`${API_URL}/requests`, { headers });

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.requests || res.data.data || [];
      setRequests(data);
    } catch (err) {
      const status = err.response?.status ? ` (HTTP ${err.response.status})` : "";
      setError(
        (err.response?.data?.message || "Could not load requests to track.") +
          status
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [token]);

  const markConfirmedDone = (id) => {
    setRequests((prev) =>
      prev.map((req) =>
        (req._id || req.id) === id
          ? { ...req, status: "Completed" }
          : req
      )
    );
  };

  const filtered = requests.filter((req) => {
    const idx = getStageIndex(req.status);
    if (filter === "all") return true;
    if (filter === "active") return idx >= 0 && idx < 3;
    if (filter === "completed") return idx === 3;
    if (filter === "rejected") return idx === -1;
    return true;
  });

  const activeCount = requests.filter((r) => {
    const idx = getStageIndex(r.status);
    return idx >= 0 && idx < 3;
  }).length;
  const completedCount = requests.filter(
    (r) => getStageIndex(r.status) === 3
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Track Request Status</h1>
          <p className="page-subtitle">
            Monitor every medical request in real time—see whether it is
            submitted, under review, approved by a doctor, or completed.
          </p>
        </div>
        <div className="header-actions">
          <button onClick={fetchRequests} className="btn btn-outline">
            Refresh Status
          </button>
          <Link to="/submit" className="btn btn-primary">
            + New Request
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Requests</div>
          <div className="stat-value">{requests.length}</div>
          <div className="stat-meta">
            Signed in as {user?.name || user?.email || "Staff"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress / Pending</div>
          <div className="stat-value">{activeCount}</div>
          <span className="badge badge-warning">Being Processed</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{completedCount}</div>
          <span className="badge badge-success">Resolved</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          marginBottom: "1.3rem",
        }}
      >
        {[
          { key: "all", label: "All Requests" },
          { key: "active", label: "In Progress" },
          { key: "completed", label: "Completed" },
          { key: "rejected", label: "Rejected" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={filter === tab.key ? "btn btn-primary" : "btn btn-outline"}
            style={{ padding: "0.42rem 0.9rem", fontSize: "0.84rem" }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div
          className="panel"
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          Loading live request statuses...
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="panel"
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          No requests found for this filter.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          {filtered.map((req) => {
            const id = req._id || req.id;
            const statusText = req.status || "Pending Approval";
            const stageIdx = getStageIndex(statusText);
            const isRejected = stageIdx === -1;

            return (
              <div key={id} className="panel" style={{ padding: "1.5rem" }}>
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "0.7rem",
                    marginBottom: "1.1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-muted)",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {req.requestId || id}
                      {req.createdAt && (
                        <span>
                          {" "}
                          • {new Date(req.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                      {req.title || req.rawInput || "Medical Request"}
                    </h3>
                    {req.requesterName && (
                      <div
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--text-muted)",
                          marginTop: "0.2rem",
                        }}
                      >
                        Requested by: {req.requesterName}
                      </div>
                    )}
                  </div>

                  <span
                    className={`badge ${
                      isRejected
                        ? "badge-danger"
                        : stageIdx === 3
                        ? "badge-success"
                        : stageIdx === 2
                        ? "badge-success"
                        : "badge-warning"
                    }`}
                    style={{ marginTop: 0 }}
                  >
                    {statusText}
                  </span>
                </div>

                {/* Progress Stepper */}
                {isRejected ? (
                  <div className="alert-error" style={{ marginBottom: 0 }}>
                    This request was rejected. Please review comments or submit a
                    revised request.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: "0.6rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {STAGES.map((label, idx) => {
                      const done = idx <= stageIdx;
                      const current = idx === stageIdx;

                      return (
                        <div key={label} style={{ textAlign: "center" }}>
                          <div
                            style={{
                              height: "8px",
                              borderRadius: "999px",
                              background: done
                                ? "linear-gradient(90deg, #0ea5e9, #14b8a6)"
                                : "var(--bg-input)",
                              border: done
                                ? "none"
                                : "1px solid var(--border)",
                              marginBottom: "0.45rem",
                            }}
                          />
                          <div
                            style={{
                              fontSize: "0.78rem",
                              fontWeight: current ? 700 : 500,
                              color: done
                                ? "var(--text-main)"
                                : "var(--text-muted)",
                            }}
                          >
                            {done ? "✓ " : ""}
                            {label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Footer Actions */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.6rem",
                    borderTop: "1px solid var(--border)",
                    paddingTop: "0.85rem",
                  }}
                >
                  <Link
                    to={`/requests/${id}`}
                    className="action-link"
                  >
                    View Full Details →
                  </Link>

                  {!isRejected && stageIdx < 3 && (
                    <button
                      onClick={() => markConfirmedDone(id)}
                      className="btn btn-primary"
                      style={{ padding: "0.38rem 0.85rem", fontSize: "0.82rem" }}
                    >
                      Confirm Completed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TrackRequests;