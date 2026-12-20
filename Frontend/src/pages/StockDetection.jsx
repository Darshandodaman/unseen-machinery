import { useState } from "react";

const INITIAL_STOCK = [
  {
    id: "st-1",
    sku: "MED-EPI-100",
    name: "Epinephrine (Adrenaline) 1mg/mL",
    category: "Emergency Medicine",
    ward: "ICU & Trauma Pharmacy",
    qty: 8,
    reorderLevel: 25,
    expiryDate: "2026-12-28",
    vendor: "Apex Pharma Supplies",
    unitCost: 140,
  },
  {
    id: "st-2",
    sku: "MED-INS-042",
    name: "Insulin Regular Vial (10mL)",
    category: "Critical Care",
    ward: "Ward 2 & Emergency",
    qty: 12,
    reorderLevel: 20,
    expiryDate: "2027-01-05",
    vendor: "BioMed Distributors",
    unitCost: 320,
  },
  {
    id: "st-3",
    sku: "SUP-O2M-019",
    name: "High-Flow Oxygen Masks (Adult)",
    category: "Consumables",
    ward: "Respiratory Store",
    qty: 15,
    reorderLevel: 50,
    expiryDate: "2028-06-30",
    vendor: "MedLine Essentials",
    unitCost: 95,
  },
  {
    id: "st-4",
    sku: "MED-HEP-088",
    name: "Heparin Sodium Injection",
    category: "Cardiac / ICU",
    ward: "Cardiac ICU",
    qty: 34,
    reorderLevel: 15,
    expiryDate: "2027-09-15",
    vendor: "Apex Pharma Supplies",
    unitCost: 260,
  },
  {
    id: "st-5",
    sku: "SUP-IVC-201",
    name: "IV Cannula 18G (Sterile)",
    category: "Consumables",
    ward: "Central Store",
    qty: 180,
    reorderLevel: 100,
    expiryDate: "2028-03-20",
    vendor: "MedLine Essentials",
    unitCost: 28,
  },
];

const getDaysUntil = (dateStr) => {
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const StockDetection = () => {
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [filter, setFilter] = useState("All");
  const [poList, setPoList] = useState([]);
  const [notice, setNotice] = useState("");

  const isLow = (item) => item.qty <= item.reorderLevel;
  const isExpiring = (item) => getDaysUntil(item.expiryDate) <= 30;

  const generateSinglePO = (item) => {
    const orderQty = Math.max(item.reorderLevel * 2 - item.qty, 20);
    const total = orderQty * item.unitCost;
    const poEntry = {
      poNumber: `PO-${Date.now().toString().slice(-5)}`,
      date: new Date().toISOString().slice(0, 10),
      vendor: item.vendor,
      sku: item.sku,
      item: item.name,
      orderQty,
      unitCost: item.unitCost,
      total,
    };

    setPoList((prev) => [poEntry, ...prev]);

    const csv = [
      "PO Number,Date,Vendor,SKU,Item,Order Qty,Unit Cost (INR),Total (INR)",
      `${poEntry.poNumber},${poEntry.date},"${poEntry.vendor}",${poEntry.sku},"${poEntry.item}",${poEntry.orderQty},${poEntry.unitCost},${poEntry.total}`,
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${poEntry.poNumber}_${item.sku}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setNotice(
      `Generated ${poEntry.poNumber} for ${orderQty}× ${item.name} (${item.vendor}) — CSV downloaded.`
    );
  };

  const restockQuick = (id) => {
    setStock((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty + item.reorderLevel } : item
      )
    );
    setNotice("Stock quantity updated locally.");
  };

  const filtered = stock.filter((item) => {
    if (filter === "Low Stock") return isLow(item);
    if (filter === "Expiring Soon") return isExpiring(item);
    return true;
  });

  const lowCount = stock.filter(isLow).length;
  const expiringCount = stock.filter(isExpiring).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock &amp; Expiry Detection</h1>
          <p className="page-subtitle">
            Automatically detect low-stock critical medicines and near-expiry batches, and generate one-click vendor Purchase Orders (POs).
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
          <div className="stat-label">Tracked SKUs</div>
          <div className="stat-value">{stock.length}</div>
          <div className="stat-meta">Medicines &amp; consumables</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock Alerts</div>
          <div className="stat-value">{lowCount}</div>
          <span className={`badge ${lowCount > 0 ? "badge-danger" : "badge-success"}`}>
            {lowCount > 0 ? "Reorder Needed" : "Healthy"}
          </span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expiring Within 30 Days</div>
          <div className="stat-value">{expiringCount}</div>
          <span className={`badge ${expiringCount > 0 ? "badge-warning" : "badge-success"}`}>
            {expiringCount > 0 ? "Batch Rotation Required" : "All Clear"}
          </span>
        </div>
        <div className="stat-card">
          <div className="stat-label">POs Generated Today</div>
          <div className="stat-value">{poList.length}</div>
          <div className="stat-meta">Ready to send to vendors</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.2rem", flexWrap: "wrap" }}>
        {["All", "Low Stock", "Expiring Soon"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={filter === tab ? "btn btn-primary" : "btn btn-outline"}
            style={{ padding: "0.42rem 0.9rem", fontSize: "0.82rem" }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Stock Table */}
      <div className="panel" style={{ marginBottom: "1.6rem" }}>
        <div className="panel-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Inventory &amp; Expiry Monitor
          </h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>SKU / Item</th>
                <th>Ward</th>
                <th>Qty / Reorder</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const daysLeft = getDaysUntil(item.expiryDate);
                const low = isLow(item);
                const expiring = isExpiring(item);

                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {item.sku} • {item.vendor}
                      </div>
                    </td>
                    <td>{item.ward}</td>
                    <td>
                      <strong style={{ color: low ? "#f87171" : "var(--text-main)" }}>
                        {item.qty}
                      </strong>{" "}
                      <span style={{ color: "var(--text-muted)" }}>/ {item.reorderLevel}</span>
                    </td>
                    <td>
                      <div>{item.expiryDate}</div>
                      <div
                        style={{
                          fontSize: "0.76rem",
                          color: expiring ? "#fbbf24" : "var(--text-muted)",
                        }}
                      >
                        {daysLeft > 0 ? `${daysLeft} days left` : "Expired"}
                      </div>
                    </td>
                    <td>
                      {low && expiring ? (
                        <span className="badge badge-danger" style={{ marginTop: 0 }}>
                          Low &amp; Expiring
                        </span>
                      ) : low ? (
                        <span className="badge badge-danger" style={{ marginTop: 0 }}>
                          Low Stock
                        </span>
                      ) : expiring ? (
                        <span className="badge badge-warning" style={{ marginTop: 0 }}>
                          Expiring Soon
                        </span>
                      ) : (
                        <span className="badge badge-success" style={{ marginTop: 0 }}>
                          Optimal
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.45rem" }}>
                        <button
                          onClick={() => generateSinglePO(item)}
                          className="btn btn-primary"
                          style={{ padding: "0.36rem 0.78rem", fontSize: "0.78rem" }}
                        >
                          Generate PO
                        </button>
                        <button
                          onClick={() => restockQuick(item.id)}
                          className="btn btn-outline"
                          style={{ padding: "0.36rem 0.78rem", fontSize: "0.78rem" }}
                        >
                          + Restock
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generated POs History */}
      {poList.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="section-title" style={{ marginBottom: 0 }}>
              Recent Purchase Orders
            </h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Vendor</th>
                  <th>Item</th>
                  <th>Order Qty</th>
                  <th>Total (INR)</th>
                </tr>
              </thead>
              <tbody>
                {poList.map((po) => (
                  <tr key={po.poNumber}>
                    <td style={{ fontFamily: "monospace", color: "var(--primary-light)" }}>
                      {po.poNumber}
                    </td>
                    <td>{po.vendor}</td>
                    <td>{po.item}</td>
                    <td>{po.orderQty}</td>
                    <td style={{ fontWeight: 600 }}>₹{po.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockDetection;