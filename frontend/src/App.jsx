import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ProjectDashboard from "./pages/ProjectDashboard.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import PortalLayout from "./components/PortalLayout.jsx";
import EmployeeIssuePage from "./pages/EmployeeIssuePage.jsx";
import EmployeeVerifyPage from "./pages/EmployeeVerifyPage.jsx";
import EmployeeVerifyImagePage from "./pages/EmployeeVerifyImagePage.jsx";
import EmployeeStudentsPage from "./pages/EmployeeStudentsPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<RequireAuth roles={["employee"]} />}>
          <Route path="/user" element={<Navigate to="/user/issue" replace />} />
          <Route
            path="/user/issue"
            element={(
              <PortalLayout role="employee" title="Issue Certificate">
                <EmployeeIssuePage />
              </PortalLayout>
            )}
          />
          <Route
            path="/user/verify"
            element={(
              <PortalLayout role="employee" title="Verify Certificate">
                <EmployeeVerifyPage />
              </PortalLayout>
            )}
          />
          <Route
            path="/user/verify-image"
            element={(
              <PortalLayout role="employee" title="Verify by Image">
                <EmployeeVerifyImagePage />
              </PortalLayout>
            )}
          />
          <Route
            path="/user/students"
            element={(
              <PortalLayout role="employee" title="Students List">
                <EmployeeStudentsPage />
              </PortalLayout>
            )}
          />
        </Route>

        <Route element={<RequireAuth roles={["admin"]} />}>
          <Route
            path="/admin"
            element={(
              <PortalLayout role="admin" title="Admin Dashboard">
                <AdminDashboard />
              </PortalLayout>
            )}
          />
          <Route
            path="/admin/users"
            element={(
              <PortalLayout role="admin" title="Employee Management">
                <AdminUsersPage />
              </PortalLayout>
            )}
          />
          <Route
            path="/dashboard"
            element={(
              <PortalLayout role="admin" title="Project Dashboard">
                <ProjectDashboard />
              </PortalLayout>
            )}
          />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
