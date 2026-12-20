import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Plus,
  Home,
  LayoutDashboard,
  MapPin,
  Pill,
  Mail,
  Bell,
  Clock,
  BarChart3,
  AlertTriangle,
  Wrench,
  ChevronDown,
  Monitor,
  Building2,
  Stethoscope,
  ClipboardList,
  ShieldCheck,
  UserCheck,
  LogIn,
  LogOut,
} from "lucide-react";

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
        <span className="brand-icon">
          <Plus size={18} strokeWidth={2.8} />
        </span>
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
        <NavLink to="/" end className="nav-link">
          <Home size={15} /> Home
        </NavLink>

        {isLoggedIn ? (
          <>
            {role === "admin" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">
                  <LayoutDashboard size={15} /> Dashboard
                </NavLink>
                <NavLink to="/track" className="nav-link">
                  <MapPin size={15} /> Track
                </NavLink>
                <NavLink to="/detection" className="nav-link">
                  <Pill size={15} /> Stock
                </NavLink>
                <NavLink to="/approvals" className="nav-link">
                  <Mail size={15} /> Replies
                </NavLink>
                <NavLink to="/reminders" className="nav-link">
                  <Clock size={15} /> Reminders
                </NavLink>
                <NavLink to="/analytics" className="nav-link">
                  <BarChart3 size={15} /> Analytics
                </NavLink>
              </>
            ) : role === "doctor" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">
                  <LayoutDashboard size={15} /> Dashboard
                </NavLink>
                <NavLink to="/track" className="nav-link">
                  <MapPin size={15} /> Track
                </NavLink>
                <NavLink to="/approvals" className="nav-link">
                  <Mail size={15} /> Replies
                </NavLink>
                <NavLink to="/reminders" className="nav-link">
                  <Bell size={15} /> Alerts
                </NavLink>
                <NavLink to="/analytics" className="nav-link">
                  <BarChart3 size={15} /> Analytics
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/submit" className="nav-link">
                  <AlertTriangle size={15} /> Report Delay
                </NavLink>
                <NavLink to="/track" className="nav-link">
                  <MapPin size={15} /> Track
                </NavLink>
                <NavLink to="/detection" className="nav-link">
                  <Pill size={15} /> Stock
                </NavLink>
                <NavLink to="/reminders" className="nav-link">
                  <Clock size={15} /> Reminders
                </NavLink>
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
                <Wrench size={15} /> Operations <ChevronDown size={14} />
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
                    <Monitor size={15} /> Equipment Log
                  </NavLink>
                  <NavLink to="/partners" className="nav-link">
                    <Building2 size={15} /> Partner Hospitals
                  </NavLink>
                  <NavLink to="/roster" className="nav-link">
                    <Stethoscope size={15} /> Doctor Roster
                  </NavLink>
                  <NavLink to="/handover" className="nav-link">
                    <ClipboardList size={15} /> Shift Handover
                  </NavLink>
                </div>
              )}
            </div>

            <span
              className="nav-user"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
            >
              {role === "admin" ? (
                <ShieldCheck size={14} />
              ) : role === "doctor" ? (
                <Stethoscope size={14} />
              ) : (
                <UserCheck size={14} />
              )}
              {displayName}
            </span>
            <button onClick={handleLogout} className="btn btn-danger">
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">
              <LogIn size={15} /> Login
            </NavLink>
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