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

      <p className="text-sm mt-2">Logged in: {user?.mobile} ({user?.role})</p>

      <div className="mt-6 flex gap-4">
        <Link className="bg-black text-white px-4 py-2 rounded" to="/admin/employees">
          Manage Employees
        </Link>
      </div>
    </div>
  );
}
