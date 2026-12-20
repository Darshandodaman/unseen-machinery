import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ShieldCheck, Send, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { analyzeRequestIntent } from "../utils/policyEngine";

const API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";

const SubmitRequest = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Medical Equipment");
  const [department, setDepartment] = useState("ICU Ward");
  const [priority, setPriority] = useState("Critical");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const preview = analyzeRequestIntent(
    `${title} ${category} ${department} ${priority} ${description}`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const rawInput = `[${priority}] ${category} - ${title} | Department: ${department} | Details: ${description}`;
    const requesterName = user?.name || user?.email || "Hospital Staff";

    try {
      await axios.post(
        `${API_URL}/requests`,
        {
          rawInput,
          requesterName,
          title,
          category,
          department,
          priority,
          description,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(
        `Delay report submitted under policy ${preview.policyId}. Escalation engine notified.`
      );
      setTitle("");
      setDescription("");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not submit request. Check your backend /api/requests route or Console."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Report Delay / Urgent Request</h1>
          <p className="page-subtitle">
            Flag missing medical equipment, delayed medicines, stalled lab
            reports, or unavailable doctors for immediate escalation.
          </p>
        </div>
      </div>

      <div className="auth-card" style={{ maxWidth: "680px", margin: "0 auto" }}>
        {error && <div className="alert-error">{error}</div>}
        {success && (
          <div
            style={{
              background: "var(--success-bg)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              color: "var(--success)",
              padding: "0.7rem 0.95rem",
              borderRadius: "8px",
              fontSize: "0.88rem",
              marginBottom: "1.15rem",
            }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Request / Resource Title</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Portable Ventilator Needed — ICU Bed 3"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1rem",
            }}
          >
            <div className="form-group">
              <label className="form-label">Bottleneck Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Medical Equipment">Medical Equipment</option>
                <option value="Medicines">Medicines / Pharmacy</option>
                <option value="Lab Reports">Lab &amp; Scan Reports</option>
                <option value="Doctor / Staff">
                  Doctor / Staff Unavailable
                </option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Department / Ward</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Emergency, ICU, Pediatrics"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority Level</label>
              <select
                className="form-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Critical">Critical (Life-Threatening)</option>
                <option value="Urgent">Urgent (High Delay Risk)</option>
                <option value="Normal">Normal</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Situation Details &amp; Patient Impact
            </label>
            <textarea
              className="form-input"
              rows={4}
              placeholder="Describe how long the delay has been, what equipment/medicine/doctor is needed, and any backup required..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              style={{ resize: "vertical" }}
            />
          </div>

          {/* Live Intent Extraction & Policy Preview */}
          {(title.trim() || description.trim()) && (
            <div
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-strong)",
                borderLeft: "3px solid var(--primary-light)",
                borderRadius: "10px",
                padding: "1rem 1.2rem",
                marginBottom: "1.2rem",
                fontSize: "0.84rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontWeight: 700,
                  color: "var(--primary-light)",
                  marginBottom: "0.55rem",
                }}
              >
                <ShieldCheck size={16} />
                Live Intent Extraction &amp; Policy Preview ({preview.policyId})
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: "0.5rem",
                  color: "var(--text-secondary)",
                }}
              >
                <div>
                  <strong>Intent:</strong> {preview.intent}
                </div>
                <div>
                  <strong>Priority:</strong> {preview.priority}
                </div>
                <div>
                  <strong>SLA Target:</strong> {preview.slaMinutes} min
                </div>
                <div>
                  <strong>Department:</strong> {preview.department}
                </div>
                <div>
                  <strong>Approver:</strong> {preview.approver}
                </div>
                <div>
                  <strong>Escalation:</strong> {preview.escalation}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: "0.85rem", marginTop: "1.4rem" }}>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ flex: 1, padding: "0.72rem" }}
            >
              <Send size={15} />
              {loading ? "Submitting Escalation..." : "Submit Urgent Request"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="btn btn-outline"
            >
              <X size={15} /> Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitRequest;