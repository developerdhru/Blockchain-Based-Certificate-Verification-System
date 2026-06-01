import { useEffect, useState } from "react";
import { fetchEmployeeStudents } from "../api";

export default function EmployeeStudentsPage() {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  const loadStudents = async () => {
    setError("");
    try {
      const data = await fetchEmployeeStudents();
      setStudents(data);
    } catch (err) {
      setError(err.message || "Failed to load students");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <section className="card">
      {error && <div className="alert error">{error}</div>}

      <div className="admin-header">
        <h2>Students List</h2>
        <button onClick={loadStudents}>Refresh</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Institution</th>
              <th>Issue Date</th>
              <th>Grade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={6}>No student records found.</td>
              </tr>
            ) : (
              students.map((item) => (
                <tr key={item.certHash} className={item.isActive ? "" : "revoked"}>
                  <td>{item.studentName}</td>
                  <td>{item.courseName}</td>
                  <td>{item.institution}</td>
                  <td>{item.issueDate}</td>
                  <td>{item.grade}</td>
                  <td>{item.isActive ? "Active" : "Revoked"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
