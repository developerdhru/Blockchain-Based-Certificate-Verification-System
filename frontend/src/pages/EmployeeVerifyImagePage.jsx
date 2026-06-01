import { useState } from "react";
import { verifyCertificateImage } from "../api";

export default function EmployeeVerifyImagePage() {
  const [imageFile, setImageFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleVerifyImage = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!imageFile) {
      setError("Please choose a certificate image");
      return;
    }

    try {
      const verified = await verifyCertificateImage(imageFile);
      setResult(verified);
    } catch (err) {
      setError(err.message || "Failed to verify image");
    }
  };

  return (
    <section className="card">
      {error && <div className="alert error">{error}</div>}

      <h2>Verify by Image</h2>
      <form onSubmit={handleVerifyImage}>
        <label>
          Certificate Image
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        </label>
        <button type="submit">Verify Image</button>
      </form>

      {result && (
        <div className={`result ${result.verified ? "success" : "warning"}`}>
          <div><strong>Status:</strong> {result.status}</div>
          <div><strong>Decoded Hash:</strong> {result.decodedHash}</div>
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
