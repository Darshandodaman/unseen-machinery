import { useState } from "react";

const PARTNER_HOSPITALS = [
  {
    id: "ph-1",
    name: "KIMS Trauma & Emergency Center",
    distance: "2.4 km",
    eta: "7 min",
    phone: "+91 836-237-4612",
    status: "Available",
    resources: [
      { item: "Portable Ventilator", qty: 3, category: "Equipment" },
      { item: "O− Blood Units", qty: 6, category: "Blood Bank" },
      { item: "ICU Beds (Adult)", qty: 4, category: "Beds" },
      { item: "Liquid Oxygen Cylinders", qty: 18, category: "Oxygen" },
    ],
  },
  {
    id: "ph-2",
    name: "SDM College of Medical Sciences",
    distance: "5.8 km",
    eta: "14 min",
    phone: "+91 836-247-7000",
    status: "Available",
    resources: [
      { item: "AB− Blood Units", qty: 5, category: "Blood Bank" },
      { item: "Portable Ventilator", qty: 2, category: "Equipment" },
      { item: "Pediatric ICU Beds", qty: 2, category: "Beds" },
      { item: "Epinephrine / Adrenaline Stock", qty: 40, category: "Medicines" },
    ],
  },
  {
    id: "ph-3",
    name: "Vivekananda General Hospital",
    distance: "3.9 km",
    eta: "11 min",
    phone: "+91 836-225-3344",
    status: "Limited",
    resources: [
      { item: "O− Blood Units", qty: 2, category: "Blood Bank" },
      { item: "Liquid Oxygen Cylinders", qty: 10, category: "Oxygen" },
      { item: "Defibrillator (Mobile)", qty: 1, category: "Equipment" },
    ],
  },
  {
    id: "ph-4",
    name: "Tatwadarsha Heart & Critical Care",
    distance: "4.6 km",
    eta: "12 min",
    phone: "+91 836-233-9900",
    status: "Available",
    resources: [
      { item: "ICU Beds (Cardiac)", qty: 3, category: "Beds" },
      { item: "Portable Ventilator", qty: 1, category: "Equipment" },
      { item: "AB− Blood Units", qty: 3, category: "Blood Bank" },
    ],
  },
];

const CATEGORIES = ["All", "Equipment", "Blood Bank", "Oxygen", "Beds", "Medicines"];

const PartnerHospitals = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [requested, setRequested] = useState({});
  const [notice, setNotice] = useState("");

  const handleTransferRequest = (hospital, resource) => {
    const key = `${hospital.id}-${resource.item}`;
    setRequested((prev) => ({ ...prev, [key]: true }));
    setNotice(
      `Emergency transfer request sent to ${hospital.name} for "${resource.item}" (ETA ~${hospital.eta}).`
    );
  };

  const filteredHospitals = PARTNER_HOSPITALS.map((h) => {
    const matchingResources = h.resources.filter((r) => {
      const matchCat = category === "All" || r.category === category;
      const matchSearch =
        !search.trim() ||
        r.item.toLowerCase().includes(search.toLowerCase()) ||
        h.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
    return { ...h, resources: matchingResources };
  }).filter((h) => h.resources.length > 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Partner Hospital Network</h1>
          <p className="page-subtitle">
            Locate spare ventilators, rare blood units, oxygen cylinders, and ICU beds at nearby partner hospitals for zero-delay emergency transfers.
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

      {/* Search & Filter Bar */}
      <div
        className="panel"
        style={{
          padding: "1.1rem 1.3rem",
          marginBottom: "1.6rem",
          display: "flex",
          gap: "0.9rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, minWidth: "220px" }}
          placeholder="Search resource or hospital (e.g., O−, Ventilator, ICU)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={category === cat ? "btn btn-primary" : "btn btn-outline"}
              style={{ padding: "0.42rem 0.85rem", fontSize: "0.8rem" }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hospital Cards */}
      {filteredHospitals.length === 0 ? (
        <div
          className="panel"
          style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}
        >
          No partner hospitals match your search filter.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {filteredHospitals.map((hospital) => (
            <div key={hospital.id} className="panel" style={{ padding: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1.1rem",
                  paddingBottom: "0.9rem",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                    {hospital.name}
                  </h3>
                  <div
                    style={{
                      fontSize: "0.84rem",
                      color: "var(--text-muted)",
                      marginTop: "0.25rem",
                    }}
                  >
                    Distance: <strong style={{ color: "var(--text-secondary)" }}>{hospital.distance}</strong> • ETA:{" "}
                    <strong style={{ color: "var(--text-secondary)" }}>{hospital.eta}</strong> • Desk: {hospital.phone}
                  </div>
                </div>
                <span
                  className={`badge ${
                    hospital.status === "Available" ? "badge-success" : "badge-warning"
                  }`}
                  style={{ marginTop: 0 }}
                >
                  {hospital.status}
                </span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Available Resource</th>
                      <th>Category</th>
                      <th>Spare Stock</th>
                      <th style={{ textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hospital.resources.map((res) => {
                      const key = `${hospital.id}-${res.item}`;
                      const isRequested = Boolean(requested[key]);

                      return (
                        <tr key={key}>
                          <td style={{ fontWeight: 600 }}>{res.item}</td>
                          <td style={{ color: "var(--text-muted)" }}>{res.category}</td>
                          <td>
                            <span className="badge badge-success" style={{ marginTop: 0 }}>
                              {res.qty} available
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            {isRequested ? (
                              <span
                                style={{
                                  color: "#34d399",
                                  fontSize: "0.84rem",
                                  fontWeight: 600,
                                }}
                              >
                                ✓ Transfer Requested
                              </span>
                            ) : (
                              <button
                                onClick={() => handleTransferRequest(hospital, res)}
                                className="btn btn-primary"
                                style={{ padding: "0.38rem 0.85rem", fontSize: "0.8rem" }}
                              >
                                Request Transfer
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PartnerHospitals;