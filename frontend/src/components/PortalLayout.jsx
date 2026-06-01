import { NavLink, useNavigate } from "react-router-dom";

export default function PortalLayout({ role, title, children }) {
  const navigate = useNavigate();
  const userRaw = localStorage.getItem("auth_user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="portal-shell">
      <aside className="sidebar">
        <h2>{role === "admin" ? "Admin Panel" : "Employee Panel"}</h2>
        <nav>
          {role === "admin" ? (
            <>
              <NavLink to="/admin" end>Dashboard</NavLink>
              <NavLink to="/admin/users">Employees</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/user/issue">Issue</NavLink>
              <NavLink to="/user/verify">Verify</NavLink>
              <NavLink to="/user/verify-image">Verify Image</NavLink>
              <NavLink to="/user/students">Students</NavLink>
            </>
          )}
        </nav>
      </aside>
      <main className="portal-main">
        <header className="portal-topbar">
          <div>
            <h1>{title}</h1>
          </div>
          <div className="portal-user">
            <span>{user?.username} ({user?.role})</span>
            <button onClick={logout}>Logout</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
