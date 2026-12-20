import { useState, useEffect } from "react";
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
  Monitor,
  Building2,
  Stethoscope,
  ClipboardList,
  ShieldCheck,
  UserCheck,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = localStorage.getItem("medops_role") || user?.role || "user";
  const adminUser = JSON.parse(
    localStorage.getItem("medops_admin_user") || "null"
  );
  const isLoggedIn = Boolean(token || (role === "admin" && adminUser));
  const displayName =
    role === "admin" ? adminUser?.name || "Admin" : user?.name || user?.email;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("medops_role");
    localStorage.removeItem("medops_admin_user");
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Top Bar (only visible on small screens) */}
      <div className="mobile-topbar">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">
            <Plus size={18} strokeWidth={2.8} />
          </span>
          <span className="brand-text">MediTrack</span>
        </Link>
        <button
          type="button"
          className="btn btn-outline"
          style={{ padding: "0.4rem 0.65rem" }}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Backdrop on mobile */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <Link to="/" className="navbar-brand">
            <span className="brand-icon">
              <Plus size={18} strokeWidth={2.8} />
            </span>
            <span className="brand-text">MediTrack</span>
          </Link>
          <span className="brand-tag" style={{ marginTop: "0.55rem", width: "fit-content" }}>
            {isLoggedIn
              ? role === "admin"
                ? "Admin"
                : role === "doctor"
                ? "Doctor"
                : "User / Nurse"
              : "MedOps"}
          </span>
        </div>

        {/* Navigation Links */}
        <div className="sidebar-scroll">
          <div className="sidebar-section-label">Main</div>
          <NavLink to="/" end className="sidebar-link">
            <Home size={16} /> Home
          </NavLink>

          {isLoggedIn ? (
            <>
              {role === "admin" ? (
                <>
                  <NavLink to="/dashboard" className="sidebar-link">
                    <LayoutDashboard size={16} /> Dashboard
                  </NavLink>
                  <NavLink to="/track" className="sidebar-link">
                    <MapPin size={16} /> Track Status
                  </NavLink>
                  <NavLink to="/detection" className="sidebar-link">
                    <Pill size={16} /> Stock &amp; Expiry
                  </NavLink>
                  <NavLink to="/approvals" className="sidebar-link">
                    <Mail size={16} /> Replies &amp; Approvals
                  </NavLink>
                  <NavLink to="/reminders" className="sidebar-link">
                    <Clock size={16} /> Auto-Reminders
                  </NavLink>
                  <NavLink to="/analytics" className="sidebar-link">
                    <BarChart3 size={16} /> Analytics
                  </NavLink>
                </>
              ) : role === "doctor" ? (
                <>
                  <NavLink to="/dashboard" className="sidebar-link">
                    <LayoutDashboard size={16} /> Dashboard
                  </NavLink>
                  <NavLink to="/track" className="sidebar-link">
                    <MapPin size={16} /> Track Status
                  </NavLink>
                  <NavLink to="/approvals" className="sidebar-link">
                    <Mail size={16} /> Replies &amp; Approvals
                  </NavLink>
                  <NavLink to="/reminders" className="sidebar-link">
                    <Bell size={16} /> Incoming Alerts
                  </NavLink>
                  <NavLink to="/analytics" className="sidebar-link">
                    <BarChart3 size={16} /> Analytics
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/submit" className="sidebar-link">
                    <AlertTriangle size={16} /> Report Delay
                  </NavLink>
                  <NavLink to="/track" className="sidebar-link">
                    <MapPin size={16} /> Track Status
                  </NavLink>
                  <NavLink to="/detection" className="sidebar-link">
                    <Pill size={16} /> Stock &amp; Expiry
                  </NavLink>
                  <NavLink to="/reminders" className="sidebar-link">
                    <Clock size={16} /> Auto-Reminders
                  </NavLink>
                </>
              )}

              <div className="sidebar-section-label" style={{ marginTop: "1rem" }}>
                Operations
              </div>
              <NavLink to="/equipment" className="sidebar-link">
                <Monitor size={16} /> Equipment Log
              </NavLink>
              <NavLink to="/partners" className="sidebar-link">
                <Building2 size={16} /> Partner Hospitals
              </NavLink>
              <NavLink to="/roster" className="sidebar-link">
                <Stethoscope size={16} /> Doctor Roster
              </NavLink>
              <NavLink to="/handover" className="sidebar-link">
                <ClipboardList size={16} /> Shift Handover
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className="sidebar-link">
                <LogIn size={16} /> Login
              </NavLink>
            </>
          )}
        </div>

        {/* Bottom User & Logout / Register Footer */}
        <div className="sidebar-footer">
          {isLoggedIn ? (
            <>
              <div className="sidebar-user">
                {role === "admin" ? (
                  <ShieldCheck size={16} style={{ color: "var(--primary-light)" }} />
                ) : role === "doctor" ? (
                  <Stethoscope size={16} style={{ color: "var(--primary-light)" }} />
                ) : (
                  <UserCheck size={16} style={{ color: "var(--primary-light)" }} />
                )}
                <span className="sidebar-user-name">{displayName}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-danger btn-full">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <Link to="/register" className="btn btn-primary btn-full">
              Register Staff
            </Link>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;