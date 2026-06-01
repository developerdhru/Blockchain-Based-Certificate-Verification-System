import { useState } from "react";
import { issueCertificate, verifyCertificate, verifyCertificateImage } from "../api";

const emptyForm = {
  studentName: "",
  courseName: "",
  certificateId: "",
  institution: "",
  issueDate: "",
  grade: "",
  employeeName: ""
};

export default function UserDashboard() {
  const [issueForm, setIssueForm] = useState(emptyForm);
  const [verifyForm, setVerifyForm] = useState(emptyForm);
  const [issueResult, setIssueResult] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [imageResult, setImageResult] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (setter) => (e) => {
    setter((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    setError("");
    setIssueResult(null);
    try {
      const result = await issueCertificate(issueForm);
      setIssueResult(result);
      if (result.imageUrl) {
        const response = await fetch(result.imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${issueForm.certificateId || "certificate"}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError(err.message || "Failed to issue");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setVerifyResult(null);
    try {
      const result = await verifyCertificate(verifyForm);
      setVerifyResult(result);
    } catch (err) {
      setError(err.message || "Failed to verify");
    }
  };

  const handleVerifyImage = async (e) => {
    e.preventDefault();
    setError("");
    setImageResult(null);
    if (!imageFile) {
      setError("Please choose a certificate image");
      return;
    }
    try {
      const result = await verifyCertificateImage(imageFile);
      setImageResult(result);
    } catch (err) {
      setError(err.message || "Failed to verify image");
    }
  };

  return (
    <div>
      {error && <div className="alert error">{error}</div>}

      <div className="grid">
        <section className="card">
          <h2>Issue Certificate</h2>
          <form onSubmit={handleIssue}>
            <label>
              Student Name
              <input name="studentName" value={issueForm.studentName} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Course Name
              <input name="courseName" value={issueForm.courseName} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Institution Name
              <input name="institution" value={issueForm.institution} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Date of Issue (DD-MM-YYYY)
              <input name="issueDate" value={issueForm.issueDate} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Certificate ID
              <input name="certificateId" value={issueForm.certificateId} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Grade / Result
              <input name="grade" value={issueForm.grade} onChange={handleChange(setIssueForm)} />
            </label>
            <label>
              Authorized Signature (Employee Name)
              <input name="employeeName" value={issueForm.employeeName} onChange={handleChange(setIssueForm)} />
            </label>
            <button type="submit">Issue</button>
          </form>
          {issueResult && (
            <div className="result">
              <div><strong>Hash:</strong> {issueResult.certHash}</div>
              <div><strong>Tx:</strong> {issueResult.txHash}</div>
              {issueResult.imageUrl && (
                <div className="image-preview">
                  <img src={issueResult.imageUrl} alt="Certificate" />
                  <a href={issueResult.imageUrl} target="_blank" rel="noreferrer">Open image</a>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card">
          <h2>Verify Certificate</h2>
          <form onSubmit={handleVerify}>
            <label>
              Student Name
              <input name="studentName" value={verifyForm.studentName} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Course Name
              <input name="courseName" value={verifyForm.courseName} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Institution Name
              <input name="institution" value={verifyForm.institution} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Date of Issue (DD-MM-YYYY)
              <input name="issueDate" value={verifyForm.issueDate} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Certificate ID
              <input name="certificateId" value={verifyForm.certificateId} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Grade / Result
              <input name="grade" value={verifyForm.grade} onChange={handleChange(setVerifyForm)} />
            </label>
            <label>
              Authorized Signature (Employee Name)
              <input name="employeeName" value={verifyForm.employeeName} onChange={handleChange(setVerifyForm)} />
            </label>
            <button type="submit">Verify</button>
          </form>
          {verifyResult && (
            <div className={`result ${verifyResult.verified ? "success" : "warning"}`}>
              <div><strong>Status:</strong> {verifyResult.status}</div>
              <div><strong>Hash:</strong> {verifyResult.certHash}</div>
              {verifyResult.existsOnChain && (
                <>
                  <div><strong>Student:</strong> {verifyResult.studentName}</div>
                  <div><strong>Course:</strong> {verifyResult.courseName}</div>
                  <div><strong>Institution:</strong> {verifyResult.institution}</div>
                  <div><strong>Date:</strong> {verifyResult.issueDate}</div>
                  <div><strong>Grade:</strong> {verifyResult.grade}</div>
                  <div><strong>Authorized By:</strong> {verifyResult.employeeName}</div>
                  {!verifyResult.isActive && (
                    <div><strong>Revoked:</strong> {verifyResult.revokedReason || "Fraud or invalid"}</div>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        <section className="card">
          <h2>Verify by Image</h2>
          <form onSubmit={handleVerifyImage}>
            <label>
              Certificate Image
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </label>
            <button type="submit">Verify Image</button>
          </form>
          {imageResult && (
            <div className={`result ${imageResult.verified ? "success" : "warning"}`}>
              <div><strong>Status:</strong> {imageResult.status}</div>
              <div><strong>Decoded Hash:</strong> {imageResult.decodedHash}</div>
              <div><strong>Hash:</strong> {imageResult.certHash}</div>
              {imageResult.existsOnChain && (
                <>
                  <div><strong>Student:</strong> {imageResult.studentName}</div>
                  <div><strong>Course:</strong> {imageResult.courseName}</div>
                  <div><strong>Institution:</strong> {imageResult.institution}</div>
                  <div><strong>Date:</strong> {imageResult.issueDate}</div>
                  <div><strong>Grade:</strong> {imageResult.grade}</div>
                  <div><strong>Authorized By:</strong> {imageResult.employeeName}</div>
                  {!imageResult.isActive && (
                    <div><strong>Revoked:</strong> {imageResult.revokedReason || "Fraud or invalid"}</div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
