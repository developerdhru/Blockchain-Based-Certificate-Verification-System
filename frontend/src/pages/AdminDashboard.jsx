import { useEffect, useState } from "react";
import { fetchCertificates, updateCertificateStatus, deleteCertificate } from "../api";

export default function AdminDashboard() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reason, setReason] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCertificates();
      setCertificates(data);
    } catch (err) {
      setError(err.message || "Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (cert) => {
    try {
      await updateCertificateStatus(cert.certHash, {
        isActive: !cert.isActive,
        reason: reason[cert.certHash] || ""
      });
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update status");
    }
  };

  const handleDelete = async (cert) => {
    if (!window.confirm("Delete this certificate record? This does not remove it from blockchain.")) {
      return;
    }
    try {
      await deleteCertificate(cert.certHash);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to delete");
    }
  };

  return (
    <div className="admin">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button onClick={loadData}>Refresh</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading && <div className="hint">Loading certificates...</div>}

      {!loading && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Institution</th>
                <th>Issue Date</th>
                <th>Grade</th>
                <th>Authorized By</th>
                <th>Certificate ID</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert.certHash} className={cert.isActive ? "" : "revoked"}>
                  <td>{cert.studentName}</td>
                  <td>{cert.courseName}</td>
                  <td>{cert.institution}</td>
                  <td>{cert.issueDate}</td>
                  <td>{cert.grade}</td>
                  <td>{cert.employeeName}</td>
                  <td>{cert.certificateId}</td>
                  <td>{cert.isActive ? "Active" : "Revoked"}</td>
                  <td className="actions">
                    <input
                      className="reason"
                      placeholder="Reason"
                      value={reason[cert.certHash] || ""}
                      onChange={(e) => setReason((prev) => ({ ...prev, [cert.certHash]: e.target.value }))}
                    />
                    <button className={cert.isActive ? "danger" : "success"} onClick={() => handleToggle(cert)}>
                      {cert.isActive ? "Revoke" : "Reinstate"}
                    </button>
                    <button className="danger" onClick={() => handleDelete(cert)}>Delete</button>
                    {cert.imageUrl && (
                      <a className="link" href={cert.imageUrl} target="_blank" rel="noreferrer">Image</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
