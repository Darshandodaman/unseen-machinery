import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome, {user?.name || "Operator"} 👋
          </h1>
          <p className="page-subtitle">
            Monitor autonomous AI workflows, approvals, and policy compliance.
          </p>
        </div>
        <Link to="/submit" className="btn btn-primary">
          + New Workflow Request
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Active Workflows</div>
          <div className="stat-value">12</div>
          <span className="stat-badge">System Online</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Approvals</div>
          <div className="stat-value">3</div>
          <span className="stat-badge" style={{ background: "rgba(245, 158, 11, 0.15)", color: "#fbbf24" }}>
            Action Needed
          </span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Policies</div>
          <div className="stat-value">8</div>
          <span className="stat-badge">Enforced</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Automation Rate</div>
          <div className="stat-value">94%</div>
          <span className="stat-badge">Optimal</span>
        </div>
      </div>

      <div className="actions-grid">
        <Link to="/submit" className="action-card">
          <div>
            <h3>Submit Request</h3>
            <p>Trigger a new AI-evaluated business workflow or operational request.</p>
          </div>
          <span className="action-link">Open workflow form →</span>
        </Link>

        <Link to="/approvals" className="action-card">
          <div>
            <h3>Approvals Queue</h3>
            <p>Review, approve, or reject requests escalated by the AI policy engine.</p>
          </div>
          <span className="action-link">Review approvals →</span>
        </Link>

        <Link to="/policies" className="action-card">
          <div>
            <h3>Governance Policies</h3>
            <p>Configure automated rules and thresholds for autonomous decision-making.</p>
          </div>
          <span className="action-link">Manage policies →</span>
        </Link>

        <Link to="/analytics" className="action-card">
          <div>
            <h3>Analytics &amp; Insights</h3>
            <p>Inspect workflow throughput, approval latency, and automation health.</p>
          </div>
          <span className="action-link">View analytics →</span>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;