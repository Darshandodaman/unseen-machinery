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
    <nav className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between text-white">
      <Link to="/" className="font-bold text-lg tracking-wide text-indigo-400">
        The Unseen Machinery
      </Link>

      <div className="flex items-center gap-5 text-sm">
        {token ? (
          <>
            <Link to="/dashboard" className="hover:text-indigo-400">Dashboard</Link>
            <Link to="/submit" className="hover:text-indigo-400">Submit Request</Link>
            <Link to="/approvals" className="hover:text-indigo-400">Approvals</Link>
            <Link to="/policies" className="hover:text-indigo-400">Policies</Link>
            <Link to="/analytics" className="hover:text-indigo-400">Analytics</Link>
            <span className="text-slate-400">{user?.name || user?.email}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-white"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-indigo-400">Login</Link>
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;