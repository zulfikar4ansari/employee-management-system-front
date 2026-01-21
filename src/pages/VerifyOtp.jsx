import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../auth/AuthContext";

export default function VerifyOtp() {
  const { state } = useLocation();
  const mobile = state?.mobile;
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const verify = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.post("/auth/verify-otp", { mobile, otp });
      const token = res.data?.data?.accessToken;
      login(token);

      // redirect by role after decode done in context
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.role === "ADMIN") navigate("/admin");
      else navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (!mobile) return <div className="p-4">Mobile missing. Go back.</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-6 rounded-xl shadow w-[360px]">
        <h1 className="text-xl font-bold mb-2">Verify OTP</h1>
        <p className="text-sm mb-4">Mobile: {mobile}</p>

        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          className="border w-full p-2 rounded mb-3"
        />

        <button
          onClick={verify}
          disabled={loading}
          className="w-full bg-black text-white p-2 rounded"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </div>
    </div>
  );
}
