import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../auth/AuthContext";
import FaceAttendanceModal from "../components/FaceAttendanceModal";

export default function EmployeeDashboard() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [msg, setMsg] = useState("");

  const [faceModalOpen, setFaceModalOpen] = useState(false);
  const [faceAction, setFaceAction] = useState("IN"); // IN | OUT

  const loadProfile = async () => {
    try {
      const res = await axiosClient.get("/employee/profile");
      setProfile(res.data.data);
    } catch (err) {
      console.error(err);
      setMsg("Failed to load profile");
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const openFaceModal = (action) => {
    setFaceAction(action);
    setFaceModalOpen(true);
  };

  const onAttendanceSuccess = (apiResponse) => {
    // refresh or show result
    setMsg(apiResponse?.message || `${faceAction} marked successfully`);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Employee Dashboard</h1>
          <p className="text-xs text-slate-500">
            Logged in as: <b>{user?.mobile}</b> | Role: <b>{user?.role}</b>
          </p>
        </div>

        <button className="underline text-sm" onClick={logout}>
          Logout
        </button>
      </div>

      {/* Body */}
      <div className="p-6 max-w-4xl mx-auto">
        {msg && (
          <div className="mb-4 p-3 rounded-xl bg-blue-50 border text-sm text-blue-800">
            {msg}
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="font-semibold text-lg mb-3">Profile</h2>

          {!profile ? (
            <p className="text-sm text-slate-500">Loading profile...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-500">Employee ID:</span>{" "}
                <b>{profile.employeeId}</b>
              </div>
              <div>
                <span className="text-slate-500">Department:</span>{" "}
                <b>{profile.department}</b>
              </div>
              <div>
                <span className="text-slate-500">Role:</span> <b>{profile.role}</b>
              </div>
              <div>
                <span className="text-slate-500">Shift:</span> <b>{profile.shift}</b>
              </div>
            </div>
          )}
        </div>

        {/* Attendance actions */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => openFaceModal("IN")}
            className="bg-green-600 text-white rounded-2xl p-5 shadow hover:opacity-90"
          >
            <div className="text-lg font-bold">Mark IN</div>
            <div className="text-sm opacity-90">
              Face verification required
            </div>
          </button>

          <button
            onClick={() => openFaceModal("OUT")}
            className="bg-red-600 text-white rounded-2xl p-5 shadow hover:opacity-90"
          >
            <div className="text-lg font-bold">Mark OUT</div>
            <div className="text-sm opacity-90">
              Face verification required
            </div>
          </button>
        </div>
      </div>

      {/* Face attendance modal */}
      <FaceAttendanceModal
        open={faceModalOpen}
        action={faceAction}
        onClose={() => setFaceModalOpen(false)}
        onSuccess={onAttendanceSuccess}
      />
    </div>
  );
}
