import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ADMIN_EMAIL = "test@gmail.com";
const ADMIN_PASS = "test@123";

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("user"); // "user" | "doctor" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    // Block anyone else from logging in as Admin
    if (role === "admin") {
      if (cleanEmail !== ADMIN_EMAIL || password !== ADMIN_PASS) {
        setError("Access denied. Only the authorized Admin can sign in here.");
        return;
      }

      // Sign in admin via backend (fallback to local session if not yet seeded in DB)
      try {
        await login(cleanEmail, password);
      } catch {
        // Admin verified locally; proceed to dashboard
      }
      localStorage.setItem("medops_role", "admin");
      localStorage.setItem(
        "medops_admin_user",
        JSON.stringify({ name: "test", email: ADMIN_EMAIL, role: "admin" })
      );
      navigate("/dashboard");
      return;
    }

    // Normal User / Doctor login
    try {
      await login(cleanEmail, password);
      localStorage.setItem("medops_role", role);
      navigate(role === "doctor" ? "/dashboard" : "/submit");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <span className="auth-badge">
          {role === "admin"
            ? "Admin Access"
            : role === "doctor"
            ? "Doctor Portal"
            : "User / Nurse Portal"}
        </span>
        <h2 className="auth-title">
          {role === "admin"
            ? "Admin Sign In"
            : role === "doctor"
            ? "Doctor Sign In"
            : "User / Nurse Sign In"}
        </h2>
        <p className="auth-subtitle">
          {role === "admin"
            ? "Restricted portal for the authorized system administrator only."
            : role === "doctor"
            ? "View emergency dashboard, receive alerts, and reply to requests or mails."
            : "Raise medical requests, check stock & expiry, and manage auto-reminders."}
        </p>

        {/* Role Selector Tabs */}
        <div style={{ display: "flex", gap: "0.45rem", marginBottom: "1.3rem" }}>
          <button
            type="button"
            onClick={() => {
              setRole("user");
              setError("");
            }}
            className={role === "user" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1, fontSize: "0.8rem", padding: "0.5rem 0.4rem" }}
          >
            👩‍⚕️ User
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("doctor");
              setError("");
            }}
            className={role === "doctor" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1, fontSize: "0.8rem", padding: "0.5rem 0.4rem" }}
          >
            🩺 Doctor
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("admin");
              setError("");
            }}
            className={role === "admin" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1, fontSize: "0.8rem", padding: "0.5rem 0.4rem" }}
          >
            🔐 Admin
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder={
                role === "admin"
                  ? "test@gmail.com"
                  : role === "doctor"
                  ? "doctor@hospital.org"
                  : "user@hospital.org"
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-full"
          >
            {loading
              ? "Signing in..."
              : role === "admin"
              ? "Sign In as Admin"
              : role === "doctor"
              ? "Enter Doctor Dashboard"
              : "Enter Request Portal"}
          </button>
        </form>

        {role !== "admin" && (
          <p className="auth-footer">
            Need an account? <Link to="/register">Register here</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;