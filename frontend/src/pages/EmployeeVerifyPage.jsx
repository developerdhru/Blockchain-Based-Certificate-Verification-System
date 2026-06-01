import { useState } from "react";
import { verifyCertificate } from "../api";

const emptyForm = {
  studentName: "",
  courseName: "",
  certificateId: "",
  institution: "",
  issueDate: "",
  grade: "",
  employeeName: ""
};

export default function EmployeeVerifyPage() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    try {
      const verified = await verifyCertificate(form);
      setResult(verified);
    } catch (err) {
      setError(err.message || "Failed to verify certificate");
    }
  };

  return (
    <section className="card">
      {error && <div className="alert error">{error}</div>}

      <h2>Verify Certificate</h2>
      <form onSubmit={handleVerify}>
        <label>
          Student Name
          <input name="studentName" value={form.studentName} onChange={handleChange} />
        </label>
        <label>
          Course Name
          <input name="courseName" value={form.courseName} onChange={handleChange} />
        </label>
        <label>
          Institution Name
          <input name="institution" value={form.institution} onChange={handleChange} />
        </label>
        <label>
          Date of Issue (DD-MM-YYYY)
          <input name="issueDate" value={form.issueDate} onChange={handleChange} />
        </label>
        <label>
          Certificate ID
          <input name="certificateId" value={form.certificateId} onChange={handleChange} />
        </label>
        <label>
          Grade / Result
          <input name="grade" value={form.grade} onChange={handleChange} />
        </label>
        <label>
          Authorized Signature (Employee Name)
          <input name="employeeName" value={form.employeeName} onChange={handleChange} />
        </label>
        <button type="submit">Verify</button>
      </form>

      {result && (
        <div className={`result ${result.verified ? "success" : "warning"}`}>
          <div><strong>Status:</strong> {result.status}</div>
          <div><strong>Hash:</strong> {result.certHash}</div>
          {result.existsOnChain && (
            <>
              <div><strong>Student:</strong> {result.studentName}</div>
              <div><strong>Course:</strong> {result.courseName}</div>
              <div><strong>Institution:</strong> {result.institution}</div>
              <div><strong>Date:</strong> {result.issueDate}</div>
              <div><strong>Grade:</strong> {result.grade}</div>
              <div><strong>Authorized By:</strong> {result.employeeName}</div>
              {!result.isActive && (
                <div><strong>Revoked:</strong> {result.revokedReason || "Fraud or invalid"}</div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
