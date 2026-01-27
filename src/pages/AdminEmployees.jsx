import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Link } from "react-router-dom";

export default function AdminEmployees() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await axiosClient.get("/admin/employees");
      setList(res?.data?.data || []);
    } catch (err) {
      const apiErr = err?.response?.data;
      setMsg(apiErr?.message || apiErr?.error || "Failed to load employees");
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const delEmp = async (employeeId) => {
    const ok = window.confirm(`Delete employee ${employeeId}?`);
    if (!ok) return;

    try {
      await axiosClient.delete(`/admin/employees/${employeeId}`);
      setMsg(`Employee ${employeeId} deleted ✅`);
      load();
    } catch (err) {
      const apiErr = err?.response?.data;
      setMsg(apiErr?.message || apiErr?.error || "Delete failed");
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Employees</h1>

        <Link
          to="/admin/employees/new"
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add Employee
        </Link>
      </div>

      {msg && (
        <div className="mt-4 p-3 rounded bg-white border text-sm text-blue-700">
          {msg}
        </div>
      )}

      <div className="mt-6 bg-white shadow rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-4 text-sm">Loading employees...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-200">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Role</th>
                <th className="p-2 text-left">Dept</th>
                <th className="p-2 text-left">Shift</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-500">
                    No employees found
                  </td>
                </tr>
              ) : (
                list.map((e) => (
                  <tr key={e.employeeId} className="border-t">
                    <td className="p-2">{e.employeeId}</td>
                    <td className="p-2">{e.role}</td>
                    <td className="p-2">{e.department}</td>
                    <td className="p-2">{e.shift}</td>

                    <td className="p-2 flex gap-3 justify-center">
                      <Link
                        className="underline"
                        to={`/admin/employees/${e.employeeId}/edit`}
                      >
                        Edit
                      </Link>

                      <Link
                        className="underline"
                        to={`/admin/employees/${e.employeeId}/face`}
                      >
                        Face
                      </Link>

                      {/* ✅ ADD THIS */}
                      <Link
                        className="underline text-blue-700"
                        to={`/admin/payroll/setup/${e.employeeId}`}
                      >
                        Payroll
                      </Link>

                      <button
                        className="underline text-red-600"
                        onClick={() => delEmp(e.employeeId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
