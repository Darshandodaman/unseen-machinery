import { useState } from "react";

const INITIAL_ROSTER = [
  {
    id: "doc-1",
    name: "Dr. Ananya Rao",
    specialty: "Emergency Medicine",
    department: "ER / Trauma",
    shift: "08:00 – 20:00",
    status: "On Duty",
    backup: "Dr. Karthik Shetty",
    phone: "+91 98450-11223",
  },
  {
    id: "doc-2",
    name: "Dr. Karthik Shetty",
    specialty: "Critical Care / ICU",
    department: "ICU Ward",
    shift: "08:00 – 20:00",
    status: "On Duty",
    backup: "Dr. Meera Kulkarni",
    phone: "+91 98450-44556",
  },
  {
    id: "doc-3",
    name: "Dr. Meera Kulkarni",
    specialty: "Cardiology",
    department: "Cardiac ICU",
    shift: "09:00 – 21:00",
    status: "In Surgery",
    backup: "Dr. Vivek Desai",
    phone: "+91 98450-77889",
  },
  {
    id: "doc-4",
    name: "Dr. Vivek Desai",
    specialty: "Pulmonology",
    department: "Respiratory Care",
    shift: "20:00 – 08:00",
    status: "On Call",
    backup: "Dr. Ananya Rao",
    phone: "+91 98450-99001",
  },
  {
    id: "doc-5",
    name: "Dr. Rahi Patil",
    specialty: "General Surgery",
    department: "OT Complex",
    shift: "08:00 – 16:00",
    status: "On Leave",
    backup: "Dr. Karthik Shetty",
    phone: "+91 98450-33445",
  },
];

const STATUS_OPTIONS = ["On Duty", "On Call", "In Surgery", "On Leave"];

const getBadgeClass = (status) => {
  if (status === "On Duty") return "badge-success";
  if (status === "On Call") return "badge-warning";
  return "badge-danger";
};

const DoctorRoster = () => {
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");

  const handleStatusChange = (docId, newStatus) => {
    setRoster((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc;
        setNotice(
          newStatus === "In Surgery" || newStatus === "On Leave"
            ? `${doc.name} marked as ${newStatus}. Alerts will auto-route to backup: ${doc.backup}.`
            : `${doc.name} status updated to ${newStatus}.`
        );
        return { ...doc, status: newStatus };
      })
    );
  };

  const filtered =
    filter === "All" ? roster : roster.filter((d) => d.status === filter);

  const onDutyCount = roster.filter((d) => d.status === "On Duty").length;
  const unavailableCount = roster.filter(
    (d) => d.status === "In Surgery" || d.status === "On Leave"
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">On-Call Doctor Roster &amp; Backup</h1>
          <p className="page-subtitle">
            Live specialist availability and automatic backup routing when a primary doctor is in surgery or on leave.
          </p>
        </div>
      </div>

      {notice && (
        <div
          style={{
            background: "var(--success-bg)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            color: "#6ee7b7",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1.4rem",
            fontSize: "0.9rem",
          }}
        >
          {notice}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Specialists</div>
          <div className="stat-value">{roster.length}</div>
          <div className="stat-meta">Across 5 critical departments</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Currently On Duty</div>
          <div className="stat-value">{onDutyCount}</div>
          <span className="badge badge-success">Available Now</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Auto-Rerouted (Unavailable)</div>
          <div className="stat-value">{unavailableCount}</div>
          <span className="badge badge-warning">Backup Assigned</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          marginBottom: "1.25rem",
        }}
      >
        {["All", ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={filter === status ? "btn btn-primary" : "btn btn-outline"}
            style={{ padding: "0.42rem 0.9rem", fontSize: "0.82rem" }}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Roster Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Active Shift Schedule
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Status</th>
                <th>Auto-Backup Specialist</th>
                <th>Update Availability</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => {
                const isUnavailable =
                  doc.status === "In Surgery" || doc.status === "On Leave";

                return (
                  <tr key={doc.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{doc.name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {doc.specialty} • {doc.phone}
                      </div>
                    </td>
                    <td>{doc.department}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{doc.shift}</td>
                    <td>
                      <span
                        className={`badge ${getBadgeClass(doc.status)}`}
                        style={{ marginTop: 0 }}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontWeight: isUnavailable ? 600 : 400,
                          color: isUnavailable
                            ? "var(--primary-light)"
                            : "var(--text-secondary)",
                        }}
                      >
                        {isUnavailable ? "↪ " : ""}
                        {doc.backup}
                      </span>
                    </td>
                    <td>
                      <select
                        className="form-input"
                        style={{ padding: "0.38rem 0.65rem", fontSize: "0.82rem", minWidth: "130px" }}
                        value={doc.status}
                        onChange={(e) => handleStatusChange(doc.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorRoster;