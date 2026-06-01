import { Navigate, Outlet } from "react-router-dom";

export default function RequireAuth({ roles }) {
  const token = localStorage.getItem("auth_token");
  const userRaw = localStorage.getItem("auth_user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/user"} replace />;
  }

  return <Outlet />;
}
