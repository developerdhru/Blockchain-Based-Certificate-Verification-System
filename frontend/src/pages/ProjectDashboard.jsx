import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCertificates } from "../api";

export default function ProjectDashboard() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchCertificates();
        setCertificates(data);
      } catch (err) {
        setError(err.message || "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const total = certificates.length;
    const active = certificates.filter((item) => item.isActive).length;
    const revoked = total - active;
    const latest = certificates.slice(0, 5);
    return { total, active, revoked, latest };
  }, [certificates]);

  return (
    <div className="overview">
      {error && <div className="alert error">{error}</div>}

      <div className="overview-grid">
        <section className="card stat-card">
          <h3>Total Certificates</h3>
          <p className="stat-value">{loading ? "..." : stats.total}</p>
        </section>
        <section className="card stat-card">
          <h3>Active</h3>
          <p className="stat-value">{loading ? "..." : stats.active}</p>
        </section>
        <section className="card stat-card">
          <h3>Revoked</h3>
          <p className="stat-value">{loading ? "..." : stats.revoked}</p>
        </section>
      </div>

      <section className="card quick-actions">
        <h2>Quick Actions</h2>
        <div className="quick-links">
          <Link to="/user" className="quick-link">Open User Portal</Link>
          <Link to="/admin" className="quick-link">Open Admin Dashboard</Link>
        </div>
      </section>

      <section className="card">
        <h2>Recent Certificates</h2>
        {loading ? (
          <div className="hint">Loading recent records...</div>
        ) : stats.latest.length === 0 ? (
          <div className="hint">No certificates issued yet.</div>
        ) : (
          <div className="recent-list">
            {stats.latest.map((item) => (
              <div key={item.certHash} className="recent-item">
                <div>
                  <strong>{item.studentName}</strong> - {item.courseName}
                </div>
                <div className={item.isActive ? "badge active" : "badge revoked"}>
                  {item.isActive ? "Active" : "Revoked"}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
