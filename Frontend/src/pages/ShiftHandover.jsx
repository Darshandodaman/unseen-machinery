import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://unseen-machinery.onrender.com/api";
const API_URL = RAW_API_URL.replace(/\/+$/, "").endsWith("/api")
  ? RAW_API_URL.replace(/\/+$/, "")
  : `${RAW_API_URL.replace(/\/+$/, "")}/api`;

const DEFAULT_CHECKLIST = [
  {
    id: "chk-1",
    category: "Critical Requests",
    item: "Verify portable ventilator handoff for ICU Bed 3",
    owner: "ICU Nurse",
    done: false,
  },
  {
    id: "chk-2",
    category: "Pharmacy & Stock",
    item: "Confirm emergency restock order for O− and AB− blood units",
    owner: "Blood Bank Lead",
    done: false,
  },
  {
    id: "chk-3",
    category: "Lab Reports",
    item: "Follow up on pending Cardiac Troponin & CT scan reports (Ward 4)",
    owner: "Duty Doctor",
    done: false,
  },
  {
    id: "chk-4",
    category: "Auto-Reminders",
    item: "Hand over active 2-hour oxygen cylinder pressure check reminder",
    owner: "Night Shift Team",
    done: true,
  },
];

const ShiftHandover = () => {
  const { user, token } = useAuth();
  const [checklist, setChecklist] = useState(DEFAULT_CHECKLIST);
  const [openRequests, setOpenRequests] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [newCategory, setNewCategory] = useState("Critical Requests");
  const [incomingLead, setIncomingLead] = useState("");
  const [shiftNote, setShiftNote] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fetchOpenRequests = async () => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_URL}/requests`, { headers });
        const data = Array.isArray(res.data)
          ? res.data
          : res.data.requests || res.data.data || [];
        const active = data.filter((r) => {
          const s = (r.status || "").toLowerCase();
          return !s.includes("complete") && !s.includes("reject");
        });
        setOpenRequests(active.slice(0, 5));
      } catch {
        // Leave empty if endpoint unavailable
      }
    };
    fetchOpenRequests();
  }, [token]);

  const toggleItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setChecklist((prev) => [
      {
        id: `chk-${Date.now()}`,
        category: newCategory,
        item: newTask.trim(),
        owner: user?.name || user?.email || "Outgoing Staff",
        done: false,
      },
      ...prev,
    ]);
    setNewTask("");
  };

  const copySummary = () => {
    const pending = checklist.filter((c) => !c.done);
    const lines = [
      `MEDOPS SHIFT HANDOVER SUMMARY (${new Date().toLocaleString()})`,
      `Outgoing: ${user?.name || user?.email || "Staff"}`,
      `Incoming Lead: ${incomingLead || "Unassigned"}`,
      "",
      `Pending Handover Items (${pending.length}):`,
      ...pending.map((p) => `- [${p.category}] ${p.item} (${p.owner})`),
      "",
      `Notes: ${shiftNote || "None"}`,
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    setNotice("Shift handover summary copied to clipboard.");
    setTimeout(() => setNotice(""), 3000);
  };

  const handleSignOff = (e) => {
    e.preventDefault();
    if (!incomingLead.trim()) {
      setNotice("Please enter the incoming shift lead's name to sign off.");
      return;
    }
    setNotice(
      `Shift handed over to ${incomingLead.trim()} at ${new Date().toLocaleTimeString()}.`
    );
  };

  const pendingCount = checklist.filter((c) => !c.done).length;
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shift Handover Log</h1>
          <p className="page-subtitle">
            Bundle open critical requests, pending lab reports, and active reminders into a clean handover checklist for the incoming shift.
          </p>
        </div>
        <div className="header-actions">
          <button onClick={copySummary} className="btn btn-outline">
            Copy Summary
          </button>
          <button onClick={() => window.print()} className="btn btn-primary">
            Print Handover
          </button>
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
          <div className="stat-label">Pending Handover Items</div>
          <div className="stat-value">{pendingCount}</div>
          <span className="badge badge-warning">Action Required</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Confirmed Complete</div>
          <div className="stat-value">{doneCount}</div>
          <span className="badge badge-success">Cleared</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open Live Requests</div>
          <div className="stat-value">{openRequests.length}</div>
          <div className="stat-meta">Pulled from active backend queue</div>
        </div>
      </div>

      {/* Add Handover Task */}
      <form
        onSubmit={addTask}
        className="panel"
        style={{
          padding: "1.15rem 1.35rem",
          marginBottom: "1.5rem",
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <select
          className="form-input"
          style={{ width: "auto", minWidth: "170px" }}
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        >
          <option value="Critical Requests">Critical Requests</option>
          <option value="Pharmacy & Stock">Pharmacy &amp; Stock</option>
          <option value="Lab Reports">Lab Reports</option>
          <option value="Auto-Reminders">Auto-Reminders</option>
        </select>
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, minWidth: "240px" }}
          placeholder="Add a task or patient follow-up for the next shift..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          + Add Item
        </button>
      </form>

      {/* Checklist Table */}
      <div className="panel" style={{ marginBottom: "1.6rem" }}>
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Handover Checklist
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style={{ width: "50px" }}>Done</th>
                <th>Category</th>
                <th>Handover Item</th>
                <th>Owner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {checklist.map((item) => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleItem(item.id)}
                      style={{ width: "16px", height: "16px", cursor: "pointer" }}
                    />
                  </td>
                  <td style={{ color: "var(--text-muted)" }}>{item.category}</td>
                  <td
                    style={{
                      fontWeight: 500,
                      textDecoration: item.done ? "line-through" : "none",
                      color: item.done ? "var(--text-muted)" : "var(--text-main)",
                    }}
                  >
                    {item.item}
                  </td>
                  <td style={{ color: "var(--text-secondary)" }}>{item.owner}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.done ? "badge-success" : "badge-warning"
                      }`}
                      style={{ marginTop: 0 }}
                    >
                      {item.done ? "Cleared" : "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sign-off Card */}
      <form onSubmit={handleSignOff} className="panel" style={{ padding: "1.5rem" }}>
        <h2 className="section-title">Shift Sign-Off</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Incoming Shift Lead Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Dr. Vivek Desai / Sister Anjali"
              value={incomingLead}
              onChange={(e) => setIncomingLead(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Additional Shift Notes</label>
            <input
              type="text"
              className="form-input"
              placeholder="Any urgent alerts or equipment downtime notes..."
              value={shiftNote}
              onChange={(e) => setShiftNote(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary">
          Confirm Shift Handover
        </button>
      </form>
    </div>
  );
};

export default ShiftHandover;