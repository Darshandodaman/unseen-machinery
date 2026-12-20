import { useEffect, useState } from "react";

const defaultReminders = [
  {
    id: "REM-1001",
    title: "CT Scan Report — ER Bed 4",
    recipient: "Dr. Menon (Radiology)",
    channel: "Doctor Message",
    intervalValue: 1,
    intervalUnit: "hours",
    status: "Pending Confirmation",
    remindersSent: 3,
    lastReminded: "12 mins ago",
    createdAt: "Today, 04:10 AM",
    completed: false,
  },
  {
    id: "REM-1002",
    title: "Pending Vendor Mail — Oxygen Cylinders",
    recipient: "supplies@medgas-vendor.com",
    channel: "Pending Mail",
    intervalValue: 1,
    intervalUnit: "days",
    status: "Pending Confirmation",
    remindersSent: 2,
    lastReminded: "Yesterday",
    createdAt: "Dec 18, 2026",
    completed: false,
  },
];

const Reminders = () => {
  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem("medops_reminders");
    return saved ? JSON.parse(saved) : defaultReminders;
  });

  const [title, setTitle] = useState("");
  const [recipient, setRecipient] = useState("");
  const [channel, setChannel] = useState("Doctor Message");
  const [intervalValue, setIntervalValue] = useState(2);
  const [intervalUnit, setIntervalUnit] = useState("hours");

  useEffect(() => {
    localStorage.setItem("medops_reminders", JSON.stringify(reminders));
  }, [reminders]);

  const handleAddReminder = (e) => {
    e.preventDefault();
    const newItem = {
      id: `REM-${Date.now().toString().slice(-4)}`,
      title,
      recipient,
      channel,
      intervalValue: Number(intervalValue),
      intervalUnit,
      status: "Pending Confirmation",
      remindersSent: 1,
      lastReminded: "Just now",
      createdAt: new Date().toLocaleString(),
      completed: false,
    };
    setReminders([newItem, ...reminders]);
    setTitle("");
    setRecipient("");
    setIntervalValue(2);
    setIntervalUnit("hours");
  };

  const handleSendPing = (id) => {
    setReminders(
      reminders.map((r) =>
        r.id === id
          ? { ...r, remindersSent: r.remindersSent + 1, lastReminded: "Just now" }
          : r
      )
    );
  };

  const handleConfirmComplete = (id) => {
    setReminders(
      reminders.map((r) =>
        r.id === id
          ? { ...r, completed: true, status: "Confirmed Complete" }
          : r
      )
    );
  };

  const pendingCount = reminders.filter((r) => !r.completed).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Auto-Reminder &amp; Follow-Up Center</h1>
          <p className="page-subtitle">
            Set custom reminder intervals (hours or days) for doctors, attenders, and pending mails. Reminders stay active until you confirm the work is complete.
          </p>
        </div>
        <span className="badge badge-danger" style={{ fontSize: "0.85rem", padding: "0.4rem 0.9rem" }}>
          {pendingCount} Active Unconfirmed
        </span>
      </div>

      {/* Create Request with Custom Reminder Interval */}
      <div className="panel" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
        <h2 className="section-title">Send Request with Auto-Reminder</h2>
        <form onSubmit={handleAddReminder}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
            }}
          >
            <div className="form-group">
              <label className="form-label">Work / Message / Request</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Check ICU ventilator delivery"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Send To (Doctor / Attender / Email)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Dr. Sharma / attender@hospital.org"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Type</label>
              <select
                className="form-input"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option value="Doctor Message">Doctor Message</option>
                <option value="Attender Task">Attender Task</option>
                <option value="Pending Mail">Pending Mail</option>
                <option value="Equipment Request">Equipment Request</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Remind Every</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="number"
                  min={1}
                  max={365}
                  className="form-input"
                  value={intervalValue}
                  onChange={(e) => setIntervalValue(e.target.value)}
                  style={{ width: "80px" }}
                  required
                />
                <select
                  className="form-input"
                  value={intervalUnit}
                  onChange={(e) => setIntervalUnit(e.target.value)}
                >
                  <option value="hours">Hour(s)</option>
                  <option value="days">Day(s)</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: "0.4rem" }}>
            Send &amp; Start Auto-Reminder
          </button>
        </form>
      </div>

      {/* Active & Completed Reminders Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            All Sent Requests &amp; Pending Mails
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Request / Subject</th>
                <th>Recipient</th>
                <th>Schedule</th>
                <th>Pings Sent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reminders.map((rem) => (
                <tr key={rem.id} style={{ opacity: rem.completed ? 0.65 : 1 }}>
                  <td><strong>{rem.id}</strong></td>
                  <td>
                    <div>{rem.title}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {rem.channel} • {rem.createdAt}
                    </div>
                  </td>
                  <td>{rem.recipient}</td>
                  <td>
                    Every {rem.intervalValue} {rem.intervalUnit}
                  </td>
                  <td>
                    {rem.remindersSent}x
                    <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                      Last: {rem.lastReminded}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${rem.completed ? "badge-success" : "badge-warning"}`}
                      style={{ marginTop: 0 }}
                    >
                      {rem.status}
                    </span>
                  </td>
                  <td>
                    {!rem.completed ? (
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                        <button
                          onClick={() => handleSendPing(rem.id)}
                          className="btn btn-outline"
                          style={{ padding: "0.35rem 0.65rem", fontSize: "0.78rem" }}
                        >
                          Remind Now
                        </button>
                        <button
                          onClick={() => handleConfirmComplete(rem.id)}
                          className="btn btn-primary"
                          style={{ padding: "0.35rem 0.65rem", fontSize: "0.78rem" }}
                        >
                          Confirm Done
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: "#34d399", fontWeight: 600, fontSize: "0.82rem" }}>
                        ✓ Confirmed
                      </span>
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

export default Reminders;