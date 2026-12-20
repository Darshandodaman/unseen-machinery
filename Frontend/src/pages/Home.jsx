import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { token } = useAuth();

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section
        style={{
          textAlign: "center",
          padding: "4rem 1.5rem 3.2rem",
          background:
            "radial-gradient(circle at top, rgba(14, 165, 233, 0.16), transparent 60%)",
          borderRadius: "20px",
          border: "1px solid var(--border)",
          marginBottom: "2.5rem",
        }}
      >
        <span className="auth-badge">Zero-Delay Healthcare Operations</span>
        <h1
          style={{
            fontSize: "2.6rem",
            fontWeight: 800,
            lineHeight: 1.2,
            marginBottom: "1rem",
            maxWidth: "820px",
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          In Other Sectors, Delay Costs Money.{" "}
          <span
            style={{
              background: "linear-gradient(90deg, #38bdf8, #2dd4bf)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            In Medical Care, Life Is the Cost.
          </span>
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "1.05rem",
            maxWidth: "680px",
            margin: "0 auto 2rem",
          }}
        >
          The Unseen Machinery automatically detects low medical stocks,
          expiring supplies, and delayed tasks—and keeps reminding doctors,
          attenders, and suppliers until the work is confirmed complete.
        </p>

        <div
          style={{
            display: "flex",
            gap: "1rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {token ? (
            <>
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: "0.75rem 1.5rem" }}>
                Open Command Center
              </Link>
              <Link to="/detection" className="btn btn-outline" style={{ padding: "0.75rem 1.5rem" }}>
                Check Stock &amp; Expiry
              </Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={{ padding: "0.75rem 1.6rem" }}>
                Register Hospital Staff
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ padding: "0.75rem 1.6rem" }}>
                Staff Login
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Core Problem Grid */}
      <h2 className="section-title" style={{ textAlign: "center", marginBottom: "1.2rem" }}>
        Problems We Prevent Before Emergencies Strike
      </h2>
      <div className="actions-grid">
        <div className="action-card">
          <h3>🩺 Equipment Shortages</h3>
          <p>
            Instantly detects missing or unavailable ventilators, oxygen units,
            and monitors before an emergency patient arrives.
          </p>
        </div>
        <div className="action-card">
          <h3>💊 Medicine &amp; Expiry Tracking</h3>
          <p>
            Flags low-stock life-saving drugs and medicines nearing expiry so
            replacements are ordered automatically.
          </p>
        </div>
        <div className="action-card">
          <h3>📄 Delayed Lab Reports</h3>
          <p>
            Monitors pending scan and blood reports and chases bottlenecks
            blocking urgent treatment decisions.
          </p>
        </div>
        <div className="action-card">
          <h3>🔔 Persistent Auto-Reminders</h3>
          <p>
            Reminds doctors, attenders, and pending mail threads every few hours
            or days until you confirm the work is completed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;