import { Link, useNavigate } from "react-router-dom";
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
        <Link to="/" className="nav-link">Home</Link>

        {isLoggedIn ? (
          <>
            {role === "admin" ? (
              <>
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/track" className="nav-link">Track Status</Link>
                <Link to="/detection" className="nav-link">Stock &amp; Expiry</Link>
                <Link to="/approvals" className="nav-link">Replies &amp; Mails</Link>
                <Link to="/reminders" className="nav-link">Auto-Reminders</Link>
                <Link to="/analytics" className="nav-link">Analytics</Link>
              </>
            ) : role === "doctor" ? (
              <>
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/track" className="nav-link">Track Status</Link>
                <Link to="/approvals" className="nav-link">Replies &amp; Mails</Link>
                <Link to="/reminders" className="nav-link">Incoming Alerts</Link>
                <Link to="/analytics" className="nav-link">Analytics</Link>
              </>
            ) : (
              <>
                <Link to="/submit" className="nav-link">Report Delay</Link>
                <Link to="/track" className="nav-link">Track Status</Link>
                <Link to="/detection" className="nav-link">Stock &amp; Expiry</Link>
                <Link to="/reminders" className="nav-link">Auto-Reminders</Link>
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
            <Link to="/login" className="nav-link">Login</Link>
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