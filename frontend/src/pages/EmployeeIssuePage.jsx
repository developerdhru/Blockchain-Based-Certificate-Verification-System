import { useState } from "react";
import { issueCertificate } from "../api";

const emptyForm = {
  studentName: "",
  courseName: "",
  certificateId: "",
  institution: "",
  issueDate: "",
  grade: "",
  employeeName: ""
};

export default function EmployeeIssuePage() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    try {
      const issued = await issueCertificate(form);
      setResult(issued);
      if (issued.imageUrl) {
        const response = await fetch(issued.imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${form.certificateId || "certificate"}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError(err.message || "Failed to issue certificate");
    }
  };

  return (
    <section className="card">
      {error && <div className="alert error">{error}</div>}

      <h2>Issue Certificate</h2>
      <form onSubmit={handleIssue}>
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
        <button type="submit">Issue</button>
      </form>

      {result && (
        <div className="result">
          <div><strong>Hash:</strong> {result.certHash}</div>
          <div><strong>Tx:</strong> {result.txHash}</div>
          {result.imageUrl && (
            <div className="image-preview">
              <img src={result.imageUrl} alt="Certificate" />
              <a href={result.imageUrl} target="_blank" rel="noreferrer">Open image</a>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
