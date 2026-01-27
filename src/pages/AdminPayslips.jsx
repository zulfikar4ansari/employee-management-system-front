import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function AdminPayslips() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const loadPayslips = async () => {
    try {
      setLoading(true);
      setMsg("");

      const res = await axiosClient.get("/payroll/slips", {
        params: { year, month },
      });

      setList(res?.data?.data || []);
    } catch (err) {
      const apiErr = err?.response?.data;
      setMsg(apiErr?.message || apiErr?.error || "Failed to load payslips");
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayslips();
    // eslint-disable-next-line
  }, []);

  const downloadSlip = async (slipId) => {
    try {
      const res = await axiosClient.get(`/payroll/slips/${slipId}/download`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `Payslip_${slipId}.pdf`;
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Download failed");
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-xl font-bold mb-4">Payslip Management</h1>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div>
            <label className="text-sm font-medium">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="border px-3 py-2 rounded w-28"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="border px-3 py-2 rounded"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", { month: "long" })}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={loadPayslips}
            className="bg-black text-white px-4 py-2 rounded self-end"
          >
            Load
          </button>
        </div>

        {msg && (
          <div className="mb-4 text-sm bg-slate-50 border p-3 rounded">
            {msg}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-4 text-sm">Loading payslips...</div>
          ) : (
            <table className="w-full text-sm border">
              <thead className="bg-slate-200">
                <tr>
                  <th className="p-2">Employee ID</th>
                  <th className="p-2">Present</th>
                  <th className="p-2">Absent</th>
                  <th className="p-2">Gross</th>
                  <th className="p-2">PF</th>
                  <th className="p-2">PT</th>
                  <th className="p-2">Net Salary</th>
                  <th className="p-2 text-center">Download</th>
                </tr>
              </thead>

              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center p-4 text-slate-500">
                      No payslips found
                    </td>
                  </tr>
                ) : (
                  list.map((s) => (
                    <tr key={s.id} className="border-t text-center">
                      <td className="p-2">{s.employeeId}</td>
                      <td className="p-2">{s.presentDays}</td>
                      <td className="p-2">{s.absentDays}</td>
                      <td className="p-2">₹{s.payableGross}</td>
                      <td className="p-2">₹{s.pfAmount}</td>
                      <td className="p-2">₹{s.ptAmount}</td>
                      <td className="p-2 font-semibold">₹{s.netSalary}</td>
                      <td className="p-2">
                        <button
                          onClick={() => downloadSlip(s.id)}
                          className="underline text-blue-600"
                        >
                          PDF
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
    </div>
  );
}
