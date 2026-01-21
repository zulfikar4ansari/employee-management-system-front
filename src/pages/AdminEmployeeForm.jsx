import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate, useParams } from "react-router-dom";

export default function AdminEmployeeForm() {
  const { employeeId: id } = useParams(); // ✅ only present in edit route
  const navigate = useNavigate();

  // ✅ Create if there is NO id param
  const isCreate = id === undefined;
  const isEdit = !isCreate;

  const [form, setForm] = useState({
    employeeId: "",
    mobile: "",
    department: "",
    role: "EMPLOYEE",
    shift: "",
    payrollMappingId: "",
  });

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const loadEmployee = async () => {
    if (!id) return;

    setLoading(true);
    setMsg("");

    try {
      const res = await axiosClient.get(`/admin/employees/${id}`);
      const e = res.data.data;

      setForm({
        employeeId: e.employeeId,
        mobile: "", // backend doesn't return mobile in edit
        department: e.department || "",
        role: e.role || "EMPLOYEE",
        shift: e.shift || "",
        payrollMappingId: e.payrollMappingId || "",
      });
    } catch (err) {
      const apiErr = err?.response?.data;
      setMsg(apiErr?.message || apiErr?.error || "Failed to fetch employee");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEdit) {
      loadEmployee();
    } else {
      // ✅ reset form for create
      setForm({
        employeeId: "",
        mobile: "",
        department: "",
        role: "EMPLOYEE",
        shift: "",
        payrollMappingId: "",
      });
      setMsg("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      if (isCreate) {
        // ✅ CREATE
        await axiosClient.post("/admin/employees", {
          employeeId: Number(form.employeeId),
          mobile: form.mobile,
          department: form.department,
          role: form.role,
          shift: form.shift,
          payrollMappingId: Number(form.payrollMappingId),
        });

        setMsg("Employee created successfully ✅");
        setTimeout(() => navigate("/admin/employees"), 700);
      } else {
        // ✅ UPDATE
        if (!id) {
          setMsg("Invalid employeeId in URL. Cannot update.");
          return;
        }

        await axiosClient.put(`/admin/employees/${id}`, {
          department: form.department,
          role: form.role,
          shift: form.shift,
          payrollMappingId: Number(form.payrollMappingId),
        });

        setMsg("Employee updated successfully ✅");
        setTimeout(() => navigate("/admin/employees"), 700);
      }
    } catch (err) {
      const apiErr = err?.response?.data;
      setMsg(apiErr?.message || apiErr?.error || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">
            {isCreate ? "Create Employee" : "Edit Employee"}
          </h1>

          <button
            className="underline text-sm"
            onClick={() => navigate("/admin/employees")}
          >
            Back
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {/* ✅ Employee ID */}
          <div>
            <label className="text-sm font-medium">Employee ID</label>
            <input
              value={form.employeeId}
              onChange={(e) => onChange("employeeId", e.target.value)}
              className={`border w-full p-2 rounded ${
                isEdit ? "bg-slate-100" : ""
              }`}
              readOnly={isEdit}
              required
            />
            {isEdit && (
              <p className="text-xs text-slate-500 mt-1">
                Employee ID cannot be changed.
              </p>
            )}
          </div>

          {/* ✅ Mobile only in CREATE */}
          {isCreate && (
            <div>
              <label className="text-sm font-medium">Mobile</label>
              <input
                value={form.mobile}
                onChange={(e) => onChange("mobile", e.target.value)}
                className="border w-full p-2 rounded"
                required
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium">Department</label>
            <input
              value={form.department}
              onChange={(e) => onChange("department", e.target.value)}
              className="border w-full p-2 rounded"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Role</label>
            <select
              value={form.role}
              onChange={(e) => onChange("role", e.target.value)}
              className="border w-full p-2 rounded"
            >
              <option value="EMPLOYEE">EMPLOYEE</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Shift</label>
            <input
              value={form.shift}
              onChange={(e) => onChange("shift", e.target.value)}
              className="border w-full p-2 rounded"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Payroll Mapping ID</label>
            <input
              value={form.payrollMappingId}
              onChange={(e) => onChange("payrollMappingId", e.target.value)}
              className="border w-full p-2 rounded"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-black text-white px-4 py-2 rounded"
            >
              {loading ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              className="bg-slate-200 px-4 py-2 rounded"
              onClick={() => navigate("/admin/employees")}
            >
              Cancel
            </button>
          </div>

          {msg && <p className="text-sm pt-2 text-blue-700">{msg}</p>}
        </form>
      </div>
    </div>
  );
}
