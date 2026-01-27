import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function AdminHolidayManagement() {
  const [holidays, setHolidays] = useState([]);
  const [form, setForm] = useState({
    holidayDate: "",
    holidayName: "",
    isPaid: true,
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const loadHolidays = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/payroll/admin/holidays");
      setHolidays(res.data || []);
    } catch (err) {
      setMsg("Failed to load holidays");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHolidays();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const addHoliday = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      await axiosClient.post("/payroll/admin/holidays", form);
      setMsg("Holiday added ✅");
      setForm({ holidayDate: "", holidayName: "", isPaid: true });
      loadHolidays();
    } catch (err) {
      setMsg("Failed to add holiday");
    }
  };

  const deleteHoliday = async (id) => {
    if (!window.confirm("Delete this holiday?")) return;
    try {
      await axiosClient.delete(`/payroll/admin/holidays/${id}`);
      setMsg("Holiday deleted");
      loadHolidays();
    } catch {
      setMsg("Delete failed");
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-xl font-bold mb-4">Holiday Management</h1>

        {msg && (
          <div className="mb-4 p-3 bg-blue-50 border text-sm text-blue-700 rounded">
            {msg}
          </div>
        )}

        {/* Add Holiday Form */}
        <form
          onSubmit={addHoliday}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
        >
          <input
            type="date"
            name="holidayDate"
            value={form.holidayDate}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <input
            type="text"
            name="holidayName"
            placeholder="Holiday Name"
            value={form.holidayName}
            onChange={handleChange}
            required
            className="border p-2 rounded"
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isPaid"
              checked={form.isPaid}
              onChange={handleChange}
            />
            Paid Holiday
          </label>

          <button className="bg-black text-white px-4 py-2 rounded">
            Add Holiday
          </button>
        </form>

        {/* Holiday List */}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-sm">Loading holidays...</p>
          ) : (
            <table className="w-full text-sm border">
              <thead className="bg-slate-200">
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Holiday</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {holidays.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center p-4 text-slate-500">
                      No holidays configured
                    </td>
                  </tr>
                ) : (
                  holidays.map((h) => (
                    <tr key={h.id} className="border-t">
                      <td className="p-2">{h.holidayDate}</td>
                      <td className="p-2">{h.holidayName}</td>
                      <td className="p-2">
                        {h.isPaid ? "Paid" : "Unpaid"}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => deleteHoliday(h.id)}
                          className="text-red-600 underline"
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
    </div>
  );
}
