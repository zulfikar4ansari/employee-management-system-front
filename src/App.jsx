import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import EmployeeDashboard from "./pages/EmployeeDashboard";

import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployees from "./pages/AdminEmployees";
import AdminEmployeeForm from "./pages/AdminEmployeeForm";
import AdminFaceEnroll from "./pages/AdminFaceEnroll";
import AdminPayrollSetup from "./pages/AdminPayrollSetup";
import AdminHolidayManagement from "./pages/AdminHolidayManagement";
import AdminPayrollRun from "./pages/AdminPayrollRun";
import AdminPayslips from "./pages/AdminPayslips";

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

          {/* ================= ADMIN ROUTES ================= */}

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

          {/* Create Employee */}
          <Route
            path="/admin/employees/new"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminEmployeeForm />
              </ProtectedRoute>
            }
          />

          {/* Edit Employee */}
          <Route
            path="/admin/employees/:employeeId/edit"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminEmployeeForm />
              </ProtectedRoute>
            }
          />

          {/* Face Enrollment */}
          <Route
            path="/admin/employees/:employeeId/face"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminFaceEnroll />
              </ProtectedRoute>
            }
          />




          {/* ================= PAYROLL ================= */}

          {/* Payroll Setup - Employee List */}
          <Route
            path="/admin/payroll/setup"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminPayrollSetup />
              </ProtectedRoute>
            }
          />

          {/* Payroll Setup - Individual Employee */}
          <Route
            path="/admin/payroll/setup/:employeeId"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminPayrollSetup />
              </ProtectedRoute>
            }
          />

          {/* Holiday Management */}
          <Route
            path="/admin/payroll/holidays"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminHolidayManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/payroll/run"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminPayrollRun />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/payroll/payslips"
            element={
              <ProtectedRoute allowRoles={["ADMIN"]}>
                <AdminPayslips />
              </ProtectedRoute>
            }
          />


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
