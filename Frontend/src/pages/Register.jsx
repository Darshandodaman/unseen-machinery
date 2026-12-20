import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ADMIN_EMAIL = "test@gmail.com";

const Register = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("user"); // "user" | "doctor"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === ADMIN_EMAIL) {
      setError("This email is reserved for the Admin account.");
      return;
    }

    try {
      // Do NOT send `role` to backend so Mongoose enum validation passes
      await register({ name, email: cleanEmail, password });
      localStorage.setItem("medops_role", role);
      localStorage.removeItem("medops_admin_user");
      navigate(role === "doctor" ? "/dashboard" : "/submit");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <span className="auth-badge">Create MedOps Account</span>
        <h2 className="auth-title">
          {role === "doctor" ? "Doctor Registration" : "User / Nurse Registration"}
        </h2>
        <p className="auth-subtitle">
          Choose your role to get the right dashboard and notifications.
        </p>

        {/* Role Selector Tabs (Admin intentionally excluded) */}
        <div style={{ display: "flex", gap: "0.6rem", marginBottom: "1.3rem" }}>
          <button
            type="button"
            onClick={() => setRole("user")}
            className={role === "user" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1, fontSize: "0.84rem" }}
          >
            👩‍⚕️ User / Nurse
          </button>
          <button
            type="button"
            onClick={() => setRole("doctor")}
            className={role === "doctor" ? "btn btn-primary" : "btn btn-outline"}
            style={{ flex: 1, fontSize: "0.84rem" }}
          >
            🩺 Doctor
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder={role === "doctor" ? "Dr. Ananya Rao" : "Sister Priya / Staff"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder={role === "doctor" ? "doctor@hospital.org" : "user@hospital.org"}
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
              ? "Creating account..."
              : `Register as ${role === "doctor" ? "Doctor" : "User"}`}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;