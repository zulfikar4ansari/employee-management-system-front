import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendOtp = async () => {
    setLoading(true);
    try {
      await axiosClient.post("/auth/send-otp", { mobile });
      navigate("/verify-otp", { state: { mobile } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-6 rounded-xl shadow w-[360px]">
        <h1 className="text-xl font-bold mb-4">EMS Login</h1>

        <input
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Enter mobile"
          className="border w-full p-2 rounded mb-3"
        />

        <button
          onClick={sendOtp}
          disabled={loading}
          className="w-full bg-black text-white p-2 rounded"
        >
          {loading ? "Sending OTP..." : "Send OTP"}
        </button>
      </div>
    </div>
  );
}
