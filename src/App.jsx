import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import EmployeeDashboard from "./pages/EmployeeDashboard";

import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployees from "./pages/AdminEmployees";
import AdminEmployeeForm from "./pages/AdminEmployeeForm";
import AdminFaceEnroll from "./pages/AdminFaceEnroll";

import ProtectedRoute from "./auth/ProtectedRoute";
import { AuthProvider } from "./auth/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />

          {/* Employee (Employee + Admin allowed) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowRoles={["EMPLOYEE", "ADMIN"]}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/employees"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminEmployees />
              </ProtectedRoute>
            }
          />

          {/* Create */}
          <Route
            path="/admin/employees/new"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminEmployeeForm />
              </ProtectedRoute>
            }
          />

          {/* Edit */}
          <Route
            path="/admin/employees/:employeeId/edit"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminEmployeeForm />
              </ProtectedRoute>
            }
          />

          {/* Face */}
          <Route
            path="/admin/employees/:employeeId/face"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminFaceEnroll />
              </ProtectedRoute>
            }
          />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
