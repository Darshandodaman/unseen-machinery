import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const role = localStorage.getItem("medops_role") || user?.role || "user";
  const adminUser = JSON.parse(localStorage.getItem("medops_admin_user") || "null");
  const isLoggedIn = Boolean(token || (role === "admin" && adminUser));
  const displayName =
    role === "admin"
      ? adminUser?.name || "test"
      : user?.name || user?.email;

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
        <NavLink to="/" end className="nav-link">Home</NavLink>

        {isLoggedIn ? (
          <>
            {role === "admin" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
                <NavLink to="/track" className="nav-link">Track Status</NavLink>
                <NavLink to="/detection" className="nav-link">Stock &amp; Expiry</NavLink>
                <NavLink to="/partners" className="nav-link">Partners</NavLink>
                <NavLink to="/roster" className="nav-link">Roster</NavLink>
                <NavLink to="/handover" className="nav-link">Handover</NavLink>
                <NavLink to="/approvals" className="nav-link">Replies &amp; Mails</NavLink>
                <NavLink to="/reminders" className="nav-link">Auto-Reminders</NavLink>
                <NavLink to="/analytics" className="nav-link">Analytics</NavLink>
              </>
            ) : role === "doctor" ? (
              <>
                <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
                <NavLink to="/track" className="nav-link">Track Status</NavLink>
                <NavLink to="/partners" className="nav-link">Partners</NavLink>
                <NavLink to="/roster" className="nav-link">Roster</NavLink>
                <NavLink to="/handover" className="nav-link">Handover</NavLink>
                <NavLink to="/approvals" className="nav-link">Replies &amp; Mails</NavLink>
                <NavLink to="/reminders" className="nav-link">Incoming Alerts</NavLink>
                <NavLink to="/analytics" className="nav-link">Analytics</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/submit" className="nav-link">Report Delay</NavLink>
                <NavLink to="/track" className="nav-link">Track Status</NavLink>
                <NavLink to="/detection" className="nav-link">Stock &amp; Expiry</NavLink>
                <NavLink to="/partners" className="nav-link">Partners</NavLink>
                <NavLink to="/roster" className="nav-link">Roster</NavLink>
                <NavLink to="/handover" className="nav-link">Handover</NavLink>
                <NavLink to="/reminders" className="nav-link">Auto-Reminders</NavLink>
              </>
            )}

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
            <NavLink to="/login" className="nav-link">Login</NavLink>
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