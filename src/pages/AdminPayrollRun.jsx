import { useState } from "react";
import axiosClient from "../api/axiosClient";

export default function AdminPayrollRun() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const runPayroll = async () => {
    if (!year || !month) {
      setMessage("Please select year and month");
      return;
    }

    try {
      setLoading(true);
      setMessage("Running payroll... Please wait ⏳");

      const res = await axiosClient.post("/payroll/run", {
        year,
        month,
      });

      setMessage(
        `✅ Payroll generated successfully for ${month}/${year}`
      );
    } catch (err) {
      const apiErr = err?.response?.data;
      setMessage(apiErr?.message || apiErr?.error || "Payroll run failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-xl font-bold mb-4">Payroll Run</h1>

        <div className="grid gap-4">
          {/* Year */}
          <div>
            <label className="block text-sm font-medium">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
            />
          </div>

          {/* Month */}
          <div>
            <label className="block text-sm font-medium">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", { month: "long" })}
                </option>
              ))}
            </select>
          </div>

          {/* Run Button */}
          <button
            onClick={runPayroll}
            disabled={loading}
            className="bg-black text-white py-2 rounded mt-2 disabled:bg-slate-400"
          >
            {loading ? "Processing..." : "Run Payroll"}
          </button>

          {/* Message */}
          {message && (
            <div className="mt-4 text-sm bg-slate-50 border p-3 rounded">
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

