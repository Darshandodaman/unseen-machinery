import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [opsOpen, setOpsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const role = localStorage.getItem("medops_role") || user?.role || "user";
  const adminUser = JSON.parse(localStorage.getItem("medops_admin_user") || "null");
  const isLoggedIn = Boolean(token || (role === "admin" && adminUser));
  const displayName =
    role === "admin"
      ? adminUser?.name || "test"
      : user?.name || user?.email;

  const isOpsActive = [
    "/equipment",
    "/partners",
    "/roster",
    "/handover",
  ].includes(location.pathname);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setOpsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("medops_role");
    localStorage.removeItem("medops_admin_user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">✚</span>
        <span className="brand-text">The Unseen Machinery</span>
        <span className="brand-tag">
          {isLoggedIn
            ? role === "admin"
              ? "Admin"
              : role === "doctor"
              ? "Doctor"
              : "User / Nurse"
            : "MedOps"}
        </span>
      </Link>

      <div className="navbar-links">
        <NavLink to="/" end className="nav-link">🏠 Home</NavLink>

        {isLoggedIn ? (
          <>
            {role === "admin" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">📊 Dashboard</NavLink>
                <NavLink to="/track" className="nav-link">📍 Track</NavLink>
                <NavLink to="/detection" className="nav-link">💊 Stock</NavLink>
                <NavLink to="/approvals" className="nav-link">📬 Replies</NavLink>
                <NavLink to="/reminders" className="nav-link">⏰ Reminders</NavLink>
                <NavLink to="/analytics" className="nav-link">📈 Analytics</NavLink>
              </>
            ) : role === "doctor" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">📊 Dashboard</NavLink>
                <NavLink to="/track" className="nav-link">📍 Track</NavLink>
                <NavLink to="/approvals" className="nav-link">📬 Replies</NavLink>
                <NavLink to="/reminders" className="nav-link">🔔 Alerts</NavLink>
                <NavLink to="/analytics" className="nav-link">📈 Analytics</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/submit" className="nav-link">🚨 Report Delay</NavLink>
                <NavLink to="/track" className="nav-link">📍 Track</NavLink>
                <NavLink to="/detection" className="nav-link">💊 Stock</NavLink>
                <NavLink to="/reminders" className="nav-link">⏰ Reminders</NavLink>
              </>
            )}

            {/* Compact Operations Dropdown */}
            <div ref={dropdownRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setOpsOpen((prev) => !prev)}
                className={`nav-link ${isOpsActive ? "active" : ""}`}
                style={{
                  background: isOpsActive ? "#eff6ff" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: "0.875rem",
                }}
              >
                🛠️ Operations <span style={{ fontSize: "0.7rem" }}>▾</span>
              </button>

              {opsOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 0.45rem)",
                    right: 0,
                    minWidth: "210px",
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    padding: "0.4rem",
                    boxShadow: "0 14px 32px rgba(15, 23, 42, 0.14)",
                    zIndex: 100,
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.15rem",
                  }}
                >
                  <NavLink to="/equipment" className="nav-link">
                    🖥️ Equipment Log
                  </NavLink>
                  <NavLink to="/partners" className="nav-link">
                    🏥 Partner Hospitals
                  </NavLink>
                  <NavLink to="/roster" className="nav-link">
                    🩺 Doctor Roster
                  </NavLink>
                  <NavLink to="/handover" className="nav-link">
                    📋 Shift Handover
                  </NavLink>
                </div>
              )}
            </div>

            <span className="nav-user">
              {role === "admin" ? "🔐 " : role === "doctor" ? "🩺 " : "👩‍⚕️ "}
              {displayName}
            </span>
            <button onClick={handleLogout} className="btn btn-danger">
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">🔑 Login</NavLink>
            <Link to="/register" className="btn btn-primary">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;