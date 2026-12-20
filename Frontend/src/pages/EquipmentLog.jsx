import { useState } from "react";

const INITIAL_EQUIPMENT = [
  {
    id: "eq-1",
    assetTag: "VENT-ICU-03",
    name: "Portable Ventilator (Hamilton-T1)",
    location: "ICU Ward — Bed 3",
    category: "Respiratory",
    status: "Operational",
    lastService: "2026-12-02",
    nextDue: "2027-01-02",
    notes: "Passed pressure & calibration check.",
  },
  {
    id: "eq-2",
    assetTag: "CT-RAD-01",
    name: "128-Slice CT Scanner",
    location: "Radiology Wing",
    category: "Imaging",
    status: "Under Repair",
    lastService: "2026-10-18",
    nextDue: "Immediate",
    notes: "Cooling fan fault; biomedical engineer on-site. Route scans to MRI/Mobile X-Ray.",
  },
  {
    id: "eq-3",
    assetTag: "DEF-ER-02",
    name: "Biphasic Defibrillator",
    location: "Emergency / Trauma Bay 2",
    category: "Cardiac",
    status: "Operational",
    lastService: "2026-11-25",
    nextDue: "2026-12-25",
    notes: "Battery at 100%, spare pads attached.",
  },
  {
    id: "eq-4",
    assetTag: "INF-PED-07",
    name: "Smart Infusion Pump",
    location: "Pediatrics Ward",
    category: "Medication Delivery",
    status: "Backup Only",
    lastService: "2026-11-10",
    nextDue: "2026-12-20",
    notes: "Held as emergency standby unit.",
  },
  {
    id: "eq-5",
    assetTag: "OXY-MAN-01",
    name: "Central Oxygen Manifold Sensor",
    location: "Utility Block B",
    category: "Oxygen Supply",
    status: "Operational",
    lastService: "2026-12-12",
    nextDue: "2027-01-12",
    notes: "Pressure stable at 4.2 bar.",
  },
];

const STATUS_OPTIONS = ["Operational", "Backup Only", "Under Repair"];

const getBadgeClass = (status) => {
  if (status === "Operational") return "badge-success";
  if (status === "Backup Only") return "badge-warning";
  return "badge-danger";
};

const EquipmentLog = () => {
  const [equipment, setEquipment] = useState(INITIAL_EQUIPMENT);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newAssetTag, setNewAssetTag] = useState("");
  const [notice, setNotice] = useState("");

  const handleStatusChange = (id, newStatus) => {
    setEquipment((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        setNotice(
          newStatus === "Under Repair"
            ? `${item.name} (${item.assetTag}) marked Under Repair. Biomedical team flagged.`
            : `${item.name} (${item.assetTag}) status updated to ${newStatus}.`
        );
        return { ...item, status: newStatus };
      })
    );
  };

  const handleAddUnit = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newLocation.trim()) return;
    const tag = newAssetTag.trim() || `EQ-${Date.now().toString().slice(-4)}`;
    setEquipment((prev) => [
      {
        id: `eq-${Date.now()}`,
        assetTag: tag,
        name: newName.trim(),
        location: newLocation.trim(),
        category: "General",
        status: "Operational",
        lastService: new Date().toISOString().slice(0, 10),
        nextDue: "In 30 days",
        notes: "Newly registered unit.",
      },
      ...prev,
    ]);
    setNewName("");
    setNewLocation("");
    setNewAssetTag("");
    setNotice(`Added ${tag} to equipment registry.`);
  };

  const filtered = equipment.filter((item) => {
    const matchStatus = filter === "All" || item.status === filter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.assetTag.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const operationalCount = equipment.filter((e) => e.status === "Operational").length;
  const repairCount = equipment.filter((e) => e.status === "Under Repair").length;
  const backupCount = equipment.filter((e) => e.status === "Backup Only").length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Equipment Maintenance &amp; Downtime</h1>
          <p className="page-subtitle">
            Monitor live readiness of critical medical devices and flag units under repair so urgent requests route to working equipment.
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

      {/* KPIs */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Operational Units</div>
          <div className="stat-value">{operationalCount}</div>
          <span className="badge badge-success">Ready for Use</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Under Repair / Down</div>
          <div className="stat-value">{repairCount}</div>
          <span className={`badge ${repairCount > 0 ? "badge-danger" : "badge-success"}`}>
            {repairCount > 0 ? "Reroute Required" : "No Downtime"}
          </span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Backup Standby</div>
          <div className="stat-value">{backupCount}</div>
          <span className="badge badge-warning">Reserve Units</span>
        </div>
      </div>

      {/* Quick Register Form */}
      <form
        onSubmit={handleAddUnit}
        className="panel"
        style={{
          padding: "1.15rem 1.35rem",
          marginBottom: "1.4rem",
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          className="form-input"
          style={{ width: "160px" }}
          placeholder="Asset Tag (e.g. ECG-04)"
          value={newAssetTag}
          onChange={(e) => setNewAssetTag(e.target.value)}
        />
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, minWidth: "200px" }}
          placeholder="Device Name (e.g. Portable ECG Monitor)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
        />
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, minWidth: "180px" }}
          placeholder="Ward / Location"
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary">
          + Register Device
        </button>
      </form>

      {/* Search & Filter */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "1.2rem",
        }}
      >
        <input
          type="text"
          className="form-input"
          style={{ maxWidth: "340px" }}
          placeholder="Search asset tag, device, or ward..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          {["All", ...STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={filter === status ? "btn btn-primary" : "btn btn-outline"}
              style={{ padding: "0.42rem 0.85rem", fontSize: "0.82rem" }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Equipment Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Critical Equipment Registry
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Asset Tag</th>
                <th>Device</th>
                <th>Location</th>
                <th>Status</th>
                <th>Next Service</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontFamily: "monospace", color: "var(--primary-light)", fontWeight: 600 }}>
                    {item.assetTag}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {item.notes}
                    </div>
                  </td>
                  <td>{item.location}</td>
                  <td>
                    <span
                      className={`badge ${getBadgeClass(item.status)}`}
                      style={{ marginTop: 0 }}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td style={{ color: "var(--text-secondary)" }}>{item.nextDue}</td>
                  <td>
                    <select
                      className="form-input"
                      style={{ padding: "0.38rem 0.65rem", fontSize: "0.82rem", minWidth: "135px" }}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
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

export default EquipmentLog;