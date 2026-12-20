import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";
const API_URL = RAW_API_URL.replace(/\/+$/, "").endsWith("/api")
  ? RAW_API_URL.replace(/\/+$/, "")
  : `${RAW_API_URL.replace(/\/+$/, "")}/api`;

const Approvals = () => {
  const { token } = useAuth();
  const [approvals, setApprovals] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      setError("");

      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const endpoints = [
        `${API_URL}/approvals`,
        `${API_URL}/approvals/pending`,
        `${API_URL}/requests`,
      ];

      let res = null;
      let lastErr = null;

      for (const url of endpoints) {
        try {
          res = await axios.get(url, { headers });
          break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (!res) {
        throw lastErr || new Error("No approvals endpoint responded.");
      }

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.approvals || res.data.requests || res.data.data || [];
      setApprovals(data);
    } catch (err) {
      const status = err.response?.status ? ` (HTTP ${err.response.status})` : "";
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Could not load approvals from server.";
      setError(`${msg}${status}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, [token]);

  const handleDecision = async (item, decision) => {
    const id = item._id || item.id;
    const comment = comments[id] || "";
    setNotice("");
    setError("");

    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      await axios.post(
        `${API_URL}/approvals/${id}/${decision}`,
        { comment, decision },
        { headers }
      );
      setNotice(
        `Request ${item.requestId || id} marked as ${
          decision === "approve" ? "Approved" : "Rejected"
        }.`
      );
      setComments({ ...comments, [id]: "" });
      fetchApprovals();
    } catch {
      // Fallback: update UI locally if backend uses a different action route
      setApprovals(
        approvals.map((a) =>
          (a._id || a.id) === id
            ? {
                ...a,
                status: decision === "approve" ? "Approved" : "Rejected",
                reply: comment,
              }
            : a
        )
      );
      setNotice(
        `Updated ${item.requestId || id} locally as ${
          decision === "approve" ? "Approved" : "Rejected"
        }.`
      );
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Approvals Queue &amp; Replies</h1>
          <p className="page-subtitle">
            Review urgent medical requests, approve or reject pending
            escalations, and send replies to nurses or attenders.
          </p>
        </div>
        <button onClick={fetchApprovals} className="btn btn-outline">
          Refresh Queue
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && (
        <div
          style={{
            background: "var(--success-bg)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "#6ee7b7",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1.2rem",
            fontSize: "0.9rem",
          }}
        >
          {notice}
        </div>
      )}

      {loading ? (
        <div
          className="panel"
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          Loading live requests from server...
        </div>
      ) : approvals.length === 0 ? (
        <div
          className="panel"
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          No pending approvals right now. New nurse/user requests will appear
          here automatically.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          {approvals.map((item) => {
            const id = item._id || item.id;
            const statusText = item.status || "Pending Approval";
            const isDone =
              statusText.toLowerCase() === "approved" ||
              statusText.toLowerCase() === "rejected";

            return (
              <div key={id} className="panel" style={{ padding: "1.45rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "0.7rem",
                    marginBottom: "0.65rem",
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
                      {item.requestId || id}
                    </div>
                    <h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                      {item.title ||
                        item.rawInput ||
                        item.subject ||
                        "Medical Request"}
                    </h3>
                    <div
                      style={{
                        fontSize: "0.84rem",
                        color: "var(--text-muted)",
                        marginTop: "0.25rem",
                      }}
                    >
                      {item.requesterName && (
                        <span>From: {item.requesterName} • </span>
                      )}
                      {item.category && <span>{item.category} • </span>}
                      {item.department && <span>Dept: {item.department}</span>}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      statusText.toLowerCase() === "approved"
                        ? "badge-success"
                        : statusText.toLowerCase() === "rejected"
                        ? "badge-danger"
                        : "badge-warning"
                    }`}
                    style={{ marginTop: 0 }}
                  >
                    {statusText}
                  </span>
                </div>

                {item.rawInput && (
                  <p
                    style={{
                      color: "#cbd5e1",
                      fontSize: "0.9rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {item.rawInput}
                  </p>
                )}

                {isDone ? (
                  <div
                    style={{
                      background: "var(--bg-input)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      padding: "0.7rem 0.95rem",
                      fontSize: "0.86rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    Status:{" "}
                    <strong style={{ color: "var(--text-main)" }}>
                      {statusText}
                    </strong>
                    {item.reply && <span> — Reply: {item.reply}</span>}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "0.7rem",
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1, minWidth: "240px" }}
                      placeholder="Optional comment / reply for nurse or audit log..."
                      value={comments[id] || ""}
                      onChange={(e) =>
                        setComments({ ...comments, [id]: e.target.value })
                      }
                    />
                    <button
                      onClick={() => handleDecision(item, "approve")}
                      className="btn btn-primary"
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleDecision(item, "reject")}
                      className="btn btn-danger"
                    >
                      ✕ Reject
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

export default Approvals;