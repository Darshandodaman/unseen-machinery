import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const recentAlerts = [
  {
    id: "REQ-4091",
    category: "Medical Equipment",
    item: "Portable Ventilator — ICU Ward B",
    delay: "18 mins overdue",
    status: "Critical",
    badge: "badge-danger",
    action: "Escalated to backup supplier",
  },
  {
    id: "REQ-4088",
    category: "Medicines",
    item: "Emergency Insulin & Epinephrine Pack",
    delay: "11 mins overdue",
    status: "Urgent",
    badge: "badge-warning",
    action: "Routing from central pharmacy",
  },
  {
    id: "REQ-4085",
    category: "Lab Reports",
    item: "CT Scan & Troponin Assay — ER Bed 4",
    delay: "On track (6 mins left)",
    status: "Processing",
    badge: "badge-success",
    action: "Radiologist assigned",
  },
  {
    id: "REQ-4082",
    category: "Doctor / Staff",
    item: "On-Call Cardiologist — Emergency",
    delay: "Primary on leave",
    status: "Covered",
    badge: "badge-success",
    action: "Standby specialist notified",
  },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Medical Operations Command Center
          </h1>
          <p className="page-subtitle">
            Welcome, {user?.name || "Operator"}. In healthcare, delay isn&apos;t just downtime—patient life is the cost. Track and resolve critical bottlenecks before emergencies escalate.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/submit" className="btn btn-primary">
            + Report Delay / Request
          </Link>
          <Link to="/approvals" className="btn btn-outline">
            View Escalations
          </Link>
        </div>
      </div>

      <div className="emergency-banner">
        <div>
          <div className="emergency-title">
            ⚠ Active Critical Alert: ICU Equipment Shortage Detected
          </div>
          <div className="emergency-desc">
            Portable Ventilator request (REQ-4091) exceeded the 15-minute emergency SLA. Auto-escalation triggered for nearby partner hospital transfer.
          </div>
        </div>
        <Link to="/approvals" className="btn btn-danger">
          Resolve Now
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Medical Equipment</div>
          <div className="stat-value">2</div>
          <div className="stat-meta">Delayed critical units</div>
          <span className="badge badge-danger">1 Critical Shortage</span>
        </div>

        <div className="stat-card">
          <div className="stat-label">Emergency Medicines</div>
          <div className="stat-value">3</div>
          <div className="stat-meta">Pending pharmacy dispatches</div>
          <span className="badge badge-warning">Stock Alert Active</span>
        </div>

        <div className="stat-card">
          <div className="stat-label">Lab &amp; Scan Reports</div>
          <div className="stat-value">7</div>
          <div className="stat-meta">Avg turnaround: 19 mins</div>
          <span className="badge badge-success">Within SLA</span>
        </div>

        <div className="stat-card">
          <div className="stat-label">Doctors &amp; Specialists</div>
          <div className="stat-value">14 / 16</div>
          <div className="stat-meta">2 on leave (backup active)</div>
          <span className="badge badge-success">ER Covered</span>
        </div>
      </div>

      <h2 className="section-title">Core Response Modules</h2>
      <div className="actions-grid">
        <Link to="/submit" className="action-card">
          <div>
            <h3>🩺 Equipment &amp; Supply Request</h3>
            <p>Flag missing ventilators, monitors, oxygen cylinders, or surgical kits immediately.</p>
          </div>
          <span className="action-link">Raise urgent request →</span>
        </Link>

        <Link to="/submit" className="action-card">
          <div>
            <h3>💊 Medicine Delay Dispatch</h3>
            <p>Trigger priority alerts to pharmacy or nearby partner hospitals for life-saving drugs.</p>
          </div>
          <span className="action-link">Request medicine →</span>
        </Link>

        <Link to="/approvals" className="action-card">
          <div>
            <h3>📄 Delayed Lab Reports</h3>
            <p>Escalate stalled blood tests, ECGs, or CT/MRI reports blocking emergency treatment.</p>
          </div>
          <span className="action-link">Check report queue →</span>
        </Link>

        <Link to="/policies" className="action-card">
          <div>
            <h3>👨‍⚕️ Doctor &amp; Staff Backup</h3>
            <p>Manage emergency leave replacements and automated on-call specialist routing.</p>
          </div>
          <span className="action-link">Manage coverage rules →</span>
        </Link>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Live Delay &amp; Bottleneck Tracker
          </h2>
          <Link to="/analytics" className="action-link">
            Full SLA Analytics →
          </Link>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Item / Resource</th>
                <th>SLA Status</th>
                <th>Severity</th>
                <th>Automated Action</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td><strong>{alert.id}</strong></td>
                  <td>{alert.category}</td>
                  <td>{alert.item}</td>
                  <td>{alert.delay}</td>
                  <td>
                    <span className={`badge ${alert.badge}`} style={{ marginTop: 0 }}>
                      {alert.status}
                    </span>
                  </td>
                  <td style={{ color: "var(--text-muted)" }}>{alert.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;