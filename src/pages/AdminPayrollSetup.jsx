import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function AdminPayrollSetup() {
  const { employeeId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const [form, setForm] = useState({
    basicSalary: "",
    hra: "",
    conveyance: "",
    medicalAllowance: "",
    specialAllowance: "",
    employerPfPercent: 12,
    employeePfPercent: 12,
    professionalTax: 200,
    esiEnabled: false,
  });

  // -----------------------------
  // Load existing payroll config
  // -----------------------------
  useEffect(() => {
    const loadConfig = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(`/payroll/admin/config/${employeeId}`);

        if (res.data) {
          setForm({
            basicSalary: res.data.basicSalary || "",
            hra: res.data.hra || "",
            conveyance: res.data.conveyance || "",
            medicalAllowance: res.data.medicalAllowance || "",
            specialAllowance: res.data.specialAllowance || "",
            employerPfPercent: res.data.employerPfPercent || 12,
            employeePfPercent: res.data.employeePfPercent || 12,
            professionalTax: res.data.professionalTax || 200,
            esiEnabled: res.data.esiEnabled || false,
          });
        }
      } catch (err) {
        console.log("No existing config, creating new.");
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [employeeId]);

  // -----------------------------
  // Handle change
  // -----------------------------
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // -----------------------------
  // Save Payroll Config
  // -----------------------------
  const handleSave = async () => {
    try {
      setSaving(true);
      setStatus("Saving payroll configuration...");

      await axiosClient.post("/payroll/admin/config", {
        employeeId: Number(employeeId),
        ...form,
      });

      setStatus("Payroll configuration saved successfully.");
    } catch (err) {
      console.error(err);
      setStatus(err?.response?.data?.message || "Failed to save payroll config.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6">Loading payroll data...</div>;

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Payroll Setup</h1>
          <button
            className="text-sm underline"
            onClick={() => navigate("/admin/employees")}
          >
            Back
          </button>
        </div>

        <p className="text-sm mb-4">
          Employee ID: <b>{employeeId}</b>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Basic Salary" name="basicSalary" value={form.basicSalary} onChange={handleChange} />
          <Input label="HRA" name="hra" value={form.hra} onChange={handleChange} />
          <Input label="Conveyance" name="conveyance" value={form.conveyance} onChange={handleChange} />
          <Input label="Medical Allowance" name="medicalAllowance" value={form.medicalAllowance} onChange={handleChange} />
          <Input label="Special Allowance" name="specialAllowance" value={form.specialAllowance} onChange={handleChange} />

          <Input label="Employer PF %" name="employerPfPercent" value={form.employerPfPercent} onChange={handleChange} />
          <Input label="Employee PF %" name="employeePfPercent" value={form.employeePfPercent} onChange={handleChange} />
          <Input label="Professional Tax (₹)" name="professionalTax" value={form.professionalTax} onChange={handleChange} />

          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              name="esiEnabled"
              checked={form.esiEnabled}
              onChange={handleChange}
            />
            <label className="text-sm">ESI Applicable</label>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-black text-white px-6 py-2 rounded disabled:bg-gray-400"
          >
            {saving ? "Saving..." : "Save Payroll Setup"}
          </button>
        </div>

        {status && <p className="mt-4 text-sm text-slate-600">{status}</p>}
      </div>
    </div>
  );
}

// Reusable Input Component
function Input({ label, name, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type="number"
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border rounded px-3 py-2 text-sm"
      />
    </div>
  );
}
