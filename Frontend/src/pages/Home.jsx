import { Link } from "react-router-dom";
import {
  Stethoscope,
  Pill,
  FileText,
  BellRing,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

const PROBLEMS = [
  {
    id: 1,
    className: "orbit-item-1",
    title: "Equipment Shortages",
    desc: "Instantly detects missing or unavailable ventilators, oxygen units, and monitors before an emergency patient arrives.",
    Icon: Stethoscope,
  },
  {
    id: 2,
    className: "orbit-item-2",
    title: "Medicine & Expiry Tracking",
    desc: "Flags low-stock life-saving drugs and medicines nearing expiry so replacements are ordered automatically.",
    Icon: Pill,
  },
  {
    id: 3,
    className: "orbit-item-3",
    title: "Delayed Lab Reports",
    desc: "Monitors pending scan and blood reports and chases bottlenecks blocking urgent treatment decisions.",
    Icon: FileText,
  },
  {
    id: 4,
    className: "orbit-item-4",
    title: "Persistent Auto-Reminders",
    desc: "Reminds doctors, attenders, and pending mail threads every few hours or days until confirmed complete.",
    Icon: BellRing,
  },
];

const Home = () => {
  return (
    <div className="page-container">
      {/* Hero Section */}
      <div
        className="panel"
        style={{
          padding: "3.5rem 2rem",
          textAlign: "center",
          marginBottom: "2rem",
        }}
      >
        <span className="auth-badge" style={{ marginBottom: "1rem" }}>
          Zero-Delay Healthcare Operations
        </span>
        <h1
          style={{
            fontSize: "clamp(1.9rem, 4vw, 2.75rem)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.2,
            maxWidth: "820px",
            margin: "0 auto 1rem",
            color: "var(--text-main)",
          }}
        >
          In Other Sectors, Delay Costs Money.{" "}
          <span style={{ color: "var(--primary)" }}>
            In Medical Care, Life Is the Cost.
          </span>
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "1.02rem",
            maxWidth: "660px",
            margin: "0 auto 2rem",
          }}
        >
          The Unseen Machinery automatically detects low medical stocks, expiring
          supplies, and delayed tasks—and keeps reminding doctors, attenders, and
          suppliers until the work is confirmed complete.
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.85rem",
            flexWrap: "wrap",
          }}
        >
          <Link to="/register" className="btn btn-primary">
            Register Hospital Staff <ArrowRight size={16} />
          </Link>
          <Link to="/login" className="btn btn-outline">
            Staff Login
          </Link>
        </div>
      </div>

      {/* Circular Orbit Section */}
      <section className="orbit-section">
        <h2
          className="section-title"
          style={{ textAlign: "center", fontSize: "1.35rem", marginBottom: "0.35rem" }}
        >
          Problems We Prevent Before Emergencies Strike
        </h2>
        <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", textAlign: "center" }}>
          Hover over any card to pause the orbit and read details
        </p>

        <div className="orbit-stage">
          <div className="orbit-track" />
          <div className="orbit-center">
            <ShieldAlert size={28} style={{ marginBottom: "0.45rem" }} />
            <span>Zero-Delay MedOps Core</span>
          </div>

          <div className="orbit-ring">
            {PROBLEMS.map(({ id, className, title, desc, Icon }) => (
              <div key={id} className={`orbit-item ${className}`}>
                <div className="orbit-card-inner">
                  <div className="orbit-card-header">
                    <span className="orbit-icon-badge">
                      <Icon size={16} />
                    </span>
                    <span>{title}</span>
                  </div>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;