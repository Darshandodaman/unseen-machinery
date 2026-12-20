import { useState } from "react";
import { useNavigate } from "react-router-dom";

const initialInventory = [
  {
    id: "MED-101",
    name: "Epinephrine Auto-Injector",
    category: "Medicine",
    location: "ER Pharmacy",
    stock: 4,
    minStock: 20,
    expiryDate: "2027-01-05",
    daysToExpiry: 16,
    assignedTo: "Dr. Rao / Central Pharmacy",
  },
  {
    id: "EQP-204",
    name: "Portable Ventilator Unit",
    category: "Equipment",
    location: "ICU Ward B",
    stock: 1,
    minStock: 4,
    expiryDate: "2028-06-01",
    daysToExpiry: 529,
    assignedTo: "Biomedical Maintenance",
  },
  {
    id: "MED-118",
    name: "Insulin Glargine Vials",
    category: "Medicine",
    location: "Ward C Storage",
    stock: 18,
    minStock: 15,
    expiryDate: "2026-12-28",
    daysToExpiry: 8,
    assignedTo: "Pharmacy Attender",
  },
  {
    id: "EQP-219",
    name: "Oxygen Cylinder (Type D)",
    category: "Equipment",
    location: "Emergency Bay",
    stock: 3,
    minStock: 12,
    expiryDate: "2029-01-10",
    daysToExpiry: 752,
    assignedTo: "Supply Vendor",
  },
  {
    id: "LAB-305",
    name: "Troponin-I Rapid Test Kits",
    category: "Lab Supply",
    location: "Diagnostics Lab",
    stock: 6,
    minStock: 25,
    expiryDate: "2027-01-12",
    daysToExpiry: 23,
    assignedTo: "Lab In-Charge",
  },
  {
    id: "MED-142",
    name: "IV Saline (0.9% NaCl)",
    category: "Medicine",
    location: "General Ward",
    stock: 120,
    minStock: 50,
    expiryDate: "2027-09-15",
    daysToExpiry: 269,
    assignedTo: "Main Store",
  },
];

const getDetectionStatus = (item) => {
  const lowStock = item.stock < item.minStock;
  const expiringSoon = item.daysToExpiry <= 30;

  if (lowStock && expiringSoon) {
    return { label: "Low Stock & Expiring", badge: "badge-danger", type: "critical" };
  }
  if (lowStock) {
    return { label: "Low Stock Detected", badge: "badge-danger", type: "low" };
  }
  if (expiringSoon) {
    return { label: `Expiring in ${item.daysToExpiry}d`, badge: "badge-warning", type: "expiry" };
  }
  return { label: "Healthy", badge: "badge-success", type: "healthy" };
};

const StockDetection = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [items] = useState(initialInventory);
  const [notice, setNotice] = useState("");

  const enriched = items.map((item) => ({
    ...item,
    status: getDetectionStatus(item),
  }));

  const filtered = enriched.filter((item) => {
    if (filter === "all") return true;
    if (filter === "issues") return item.status.type !== "healthy";
    if (filter === "low") return item.stock < item.minStock;
    if (filter === "expiry") return item.daysToExpiry <= 30;
    return true;
  });

  const lowCount = enriched.filter((i) => i.stock < i.minStock).length;
  const expiryCount = enriched.filter((i) => i.daysToExpiry <= 30).length;

  const triggerReminder = (item) => {
    const existing = JSON.parse(localStorage.getItem("medops_reminders") || "[]");
    const newReminder = {
      id: `REM-${Date.now().toString().slice(-4)}`,
      title: `Restock / Replace: ${item.name} (${item.location})`,
      recipient: item.assignedTo,
      channel: "Request & Mail",
      intervalValue: 2,
      intervalUnit: "hours",
      status: "Pending Confirmation",
      remindersSent: 1,
      lastReminded: "Just now",
      createdAt: new Date().toLocaleString(),
      completed: false,
    };
    localStorage.setItem("medops_reminders", JSON.stringify([newReminder, ...existing]));
    setNotice(`Auto-reminder started for "${item.name}" → ${item.assignedTo} (every 2 hours until confirmed).`);
    setTimeout(() => setNotice(""), 4500);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Medical Requirement &amp; Expiry Detection</h1>
          <p className="page-subtitle">
            Automatically detects where stock is running low or expiry dates are approaching so requests can be escalated before emergencies happen.
          </p>
        </div>
        <button onClick={() => navigate("/reminders")} className="btn btn-primary">
          Open Auto-Reminders →
        </button>
      </div>

      {notice && (
        <div
          style={{
            background: "var(--success-bg)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "#6ee7b7",
            padding: "0.8rem 1rem",
            borderRadius: "10px",
            marginBottom: "1.4rem",
            fontSize: "0.9rem",
          }}
        >
          {notice}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Low Stock Alerts</div>
          <div className="stat-value">{lowCount}</div>
          <span className="badge badge-danger">Refill Required</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expiring Within 30 Days</div>
          <div className="stat-value">{expiryCount}</div>
          <span className="badge badge-warning">Replace Soon</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Monitored Items</div>
          <div className="stat-value">{items.length}</div>
          <span className="badge badge-success">Auto-Scan Active</span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header" style={{ flexWrap: "wrap", gap: "0.8rem" }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Detected Requirements
          </h2>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {[
              { key: "all", label: "All Items" },
              { key: "issues", label: "All Alerts" },
              { key: "low", label: "Low Stock" },
              { key: "expiry", label: "Expiring Soon" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={filter === tab.key ? "btn btn-primary" : "btn btn-outline"}
                style={{ padding: "0.4rem 0.85rem", fontSize: "0.82rem" }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Item ID</th>
                <th>Name / Category</th>
                <th>Ward / Location</th>
                <th>Stock / Min</th>
                <th>Expiry Date</th>
                <th>Detection Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.id}</strong></td>
                  <td>
                    <div>{item.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{item.category}</div>
                  </td>
                  <td>{item.location}</td>
                  <td>
                    <span style={{ color: item.stock < item.minStock ? "#f87171" : "var(--text-main)", fontWeight: 600 }}>
                      {item.stock}
                    </span>{" "}
                    / {item.minStock}
                  </td>
                  <td>
                    <div>{item.expiryDate}</div>
                    <div style={{ fontSize: "0.78rem", color: item.daysToExpiry <= 30 ? "#fbbf24" : "var(--text-muted)" }}>
                      {item.daysToExpiry} days left
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${item.status.badge}`} style={{ marginTop: 0 }}>
                      {item.status.label}
                    </span>
                  </td>
                  <td>
                    {item.status.type !== "healthy" ? (
                      <button
                        onClick={() => triggerReminder(item)}
                        className="btn btn-primary"
                        style={{ padding: "0.38rem 0.75rem", fontSize: "0.8rem" }}
                      >
                        Request &amp; Remind
                      </button>
                    ) : (
                      <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StockDetection;