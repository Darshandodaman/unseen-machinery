import { useEffect, useState } from "react";
import axios from "axios";
import {
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { analyzeRequestIntent } from "../utils/policyEngine";

const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";
const API_URL = RAW_API_URL.replace(/\/+$/, "").endsWith("/api")
  ? RAW_API_URL.replace(/\/+$/, "")
  : `${RAW_API_URL.replace(/\/+$/, "")}/api`;

const STEPS = ["Submitted", "Under Review", "Approved / Replied", "Completed"];

const getStepIndex = (status = "") => {
  const s = status.toLowerCase();
  if (s.includes("complete")) return 3;
  if (s.includes("approve") || s.includes("repl")) return 2;
  if (s.includes("review") || s.includes("progress")) return 1;
  return 0;
};

const TrackRequests = () => {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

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
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Could not load requests from server.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [token]);

  const markCompleted = (id, requestId) => {
    setRequests((prev) =>
      prev.map((r) =>
        (r._id || r.id) === id ? { ...r, status: "Completed" } : r
      )
    );
    setNotice(`Marked ${requestId || id} as Completed.`);
    setTimeout(() => setNotice(""), 3000);
  };

  const filtered = requests.filter((req) => {
    const s = (req.status || "Submitted").toLowerCase();
    if (filter === "In Progress")
      return !s.includes("complete") && !s.includes("reject");
    if (filter === "Completed") return s.includes("complete");
    if (filter === "Rejected") return s.includes("reject");
    return true;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Track Request Status</h1>
          <p className="page-subtitle">
            Monitor live execution progress, matched hospital policies, SLA
            limits, and escalation paths for every submitted request.
          </p>
        </div>
        <button onClick={fetchRequests} className="btn btn-outline">
          <RefreshCw size={15} /> Refresh Status
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && (
        <div
          style={{
            background: "var(--success-bg)",
            border: "1px solid rgba(52, 211, 153, 0.35)",
            color: "var(--success)",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1.2rem",
            fontSize: "0.9rem",
          }}
        >
          {notice}
        </div>
      )}

      {/* Filter Tabs */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          marginBottom: "1.4rem",
        }}
      >
        {["All", "In Progress", "Completed", "Rejected"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={filter === tab ? "btn btn-primary" : "btn btn-outline"}
            style={{ padding: "0.42rem 0.9rem", fontSize: "0.82rem" }}
          >
            {tab === "All" ? "All Requests" : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div
          className="panel"
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          Loading live execution history...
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
            const statusText = req.status || "Submitted";
            const isRejected = statusText.toLowerCase().includes("reject");
            const isCompleted = statusText.toLowerCase().includes("complete");
            const activeStep = getStepIndex(statusText);
            const policy = analyzeRequestIntent(
              `${req.title || ""} ${req.rawInput || ""} ${req.subject || ""}`
            );

            return (
              <div key={id} className="panel" style={{ padding: "1.45rem" }}>
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                    marginBottom: "0.7rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {req.requestId || id}
                    </div>
                    <h3 style={{ fontSize: "1.12rem", fontWeight: 700 }}>
                      {req.title || req.rawInput || "Medical Request"}
                    </h3>
                    <div
                      style={{
                        fontSize: "0.83rem",
                        color: "var(--text-muted)",
                        marginTop: "0.2rem",
                      }}
                    >
                      {req.requesterName && (
                        <span>From: {req.requesterName} • </span>
                      )}
                      {req.category && <span>{req.category} • </span>}
                      {req.department && <span>Dept: {req.department}</span>}
                    </div>
                  </div>

                  <span
                    className={`badge ${
                      isCompleted
                        ? "badge-success"
                        : isRejected
                        ? "badge-danger"
                        : "badge-warning"
                    }`}
                    style={{ marginTop: 0 }}
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={13} />
                    ) : isRejected ? (
                      <XCircle size={13} />
                    ) : (
                      <Clock size={13} />
                    )}
                    {statusText}
                  </span>
                </div>

                {req.rawInput && (
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "0.9rem",
                      marginBottom: "0.85rem",
                    }}
                  >
                    {req.rawInput}
                  </p>
                )}

                {/* Explainable Policy Decision Box */}
                <div
                  style={{
                    marginBottom: "1rem",
                    padding: "0.78rem 1rem",
                    background: "var(--bg-input)",
                    border: "1px solid var(--border)",
                    borderLeft: "3px solid var(--primary-light)",
                    borderRadius: "8px",
                    fontSize: "0.82rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      marginBottom: "0.22rem",
                    }}
                  >
                    <ShieldCheck
                      size={15}
                      style={{ color: "var(--primary-light)", flexShrink: 0 }}
                    />
                    <strong style={{ color: "var(--primary-light)" }}>
                      Policy Applied: {policy.policyId}
                    </strong>
                    <span>
                      — {policy.policyName} (SLA: {policy.slaMinutes} min)
                    </span>
                  </div>
                  <div style={{ color: "var(--text-muted)" }}>
                    <strong>Intent:</strong> {policy.intent} •{" "}
                    <strong>Dept:</strong> {policy.department} •{" "}
                    <strong>Approver:</strong> {policy.approver}
                  </div>
                  <div style={{ marginTop: "0.18rem", color: "var(--text-muted)" }}>
                    <strong>Escalation Path:</strong> {policy.escalation}
                  </div>
                </div>

                {/* 4-Step Progress Stepper */}
                {!isRejected ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: "0.5rem",
                      marginBottom: isCompleted ? 0 : "1rem",
                    }}
                  >
                    {STEPS.map((step, idx) => {
                      const reached = idx <= activeStep;
                      return (
                        <div key={step} style={{ textAlign: "center" }}>
                          <div
                            style={{
                              height: "6px",
                              borderRadius: "999px",
                              background: reached
                                ? idx === 3
                                  ? "var(--success)"
                                  : "var(--primary)"
                                : "var(--border-strong)",
                              marginBottom: "0.4rem",
                              transition: "background 0.25s ease",
                            }}
                          />
                          <div
                            style={{
                              fontSize: "0.75rem",
                              fontWeight: reached ? 600 : 400,
                              color: reached
                                ? "var(--text-main)"
                                : "var(--text-muted)",
                            }}
                          >
                            {step}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      color: "var(--danger)",
                      fontSize: "0.84rem",
                    }}
                  >
                    <AlertCircle size={15} />
                    This request was rejected during review.
                  </div>
                )}

                {!isCompleted && !isRejected && (
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                      onClick={() => markCompleted(id, req.requestId)}
                      className="btn btn-primary"
                      style={{ padding: "0.42rem 0.9rem", fontSize: "0.82rem" }}
                    >
                      <CheckCircle2 size={15} /> Confirm Completed
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TrackRequests;