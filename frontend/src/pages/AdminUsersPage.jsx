import { useEffect, useState } from "react";
import { createEmployee, fetchUsers, updateUser } from "../api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ username: "", password: "", role: "employee" });

  const load = async () => {
    setError("");
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message || "Failed to load users");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createEmployee(form);
      setForm({ username: "", password: "", role: "employee" });
      await load();
    } catch (err) {
      setError(err.message || "Failed to create user");
    }
  };

  const toggleActive = async (user) => {
    setError("");
    try {
      await updateUser(user.id, { isActive: !user.isActive });
      await load();
    } catch (err) {
      setError(err.message || "Failed to update user");
    }
  };

  return (
    <div className="admin-users">
      {error && <div className="alert error">{error}</div>}

      <section className="card">
        <h2>Add Employee</h2>
        <form onSubmit={submit}>
          <label>Username<input name="username" value={form.username} onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))} /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} /></label>
          <label>Role
            <select name="role" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button type="submit">Create User</button>
        </form>
      </section>

      <section className="card">
        <h2>Users</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Username</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.role}</td>
                  <td>{user.isActive ? "Active" : "Disabled"}</td>
                  <td><button className={user.isActive ? "danger" : "success"} onClick={() => toggleActive(user)}>{user.isActive ? "Disable" : "Enable"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
