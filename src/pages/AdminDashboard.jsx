import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="p-6">
      <div className="flex justify-between">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <button onClick={logout} className="underline">Logout</button>
      </div>

      <p className="text-sm mt-2">
        Logged in: {user?.mobile} ({user?.role})
      </p>

      {/* Admin Actions */}
      <div className="mt-6 flex flex-wrap gap-4">

        <Link
          className="bg-black text-white px-4 py-2 rounded"
          to="/admin/employees"
        >
          Manage Employees
        </Link>

        <Link
          className="bg-slate-800 text-white px-4 py-2 rounded"
          to="/admin/payroll/setup"
        >
          Payroll Setup
        </Link>

        <Link
          className="bg-slate-700 text-white px-4 py-2 rounded"
          to="/admin/payroll/holidays"
        >
          Holiday Management
        </Link>

        <Link
          className="bg-slate-600 text-white px-4 py-2 rounded"
          to="/admin/payroll/run"
        >
          Run Payroll
        </Link>

        <Link
          to="/admin/payroll/payslips"
          className="bg-purple-600 text-white px-4 py-2 rounded"
        >
          Payslips
        </Link>

      </div>
    </div>
  );
}
