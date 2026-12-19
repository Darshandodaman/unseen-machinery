import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">✚</span>
        <span className="brand-text">The Unseen Machinery</span>
        <span className="brand-tag">MedOps</span>
      </Link>

      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/dashboard" className="nav-link">Command Center</Link>
            <Link to="/submit" className="nav-link">Report Delay</Link>
            <Link to="/approvals" className="nav-link">Escalations</Link>
            <Link to="/policies" className="nav-link">SLA Policies</Link>
            <Link to="/analytics" className="nav-link">Analytics</Link>
            <span className="nav-user">{user?.name || user?.email}</span>
            <button onClick={handleLogout} className="btn btn-danger">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn btn-primary">
              Register Hospital Staff
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;