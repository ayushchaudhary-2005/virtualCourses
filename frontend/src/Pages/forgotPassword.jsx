import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { serverURL } from "../App";
import { ClipLoader } from "react-spinners";
import { toast } from "react-toastify";



function ForgetPassword() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword ,setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await axios.post(
        serverURL + "/api/auth/sendOtp",
        { email },
        { withCredentials: true }
      );
      console.log(result.data);
      toast.success("Otp sent successfully");
      setStep(2);
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await axios.post(
        serverURL + "/api/auth/verifyOtp",
        { email, otp },
        { withCredentials: true }
      );
      console.log(result.data);
      toast.success("Otp verification successful");
      setStep(3);
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPass = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const result = await axios.post(
        serverURL + "/api/auth/resetPassword",
        { email, password: newPassword },
        { withCredentials: true }
      );
      console.log(result.data);
      toast.success("Password reset successfully");
      navigate("/login");
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">

      {/* STEP 1 - EMAIL */}
      {step === 1 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Forgot Your Password?
          </h2>

          <form
            className="space-y-4"
            onSubmit={sendOtp}
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Enter your email address
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                required
                className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black" onChange={(e)=>setEmail(e.target.value)} value={email}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-black hover:bg-[#4b4b4b] text-white py-2 px-4 rounded-md font-medium"
              disabled={loading}
            >
              {loading ? <ClipLoader color='white'/> : "Send OTP"}
            </button>
          </form>

          <div
            className="text-sm text-center mt-4 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}

      {/* STEP 2 - OTP */}
      {step === 2 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          
          <h2 className="text-2xl font-bold mb-4 text-center">
            Enter OTP
          </h2>

          <p className="text-sm text-gray-500 text-center mb-4">
            Please enter the 4-digit code sent to your email.
          </p>

          <form
            className="space-y-4"
            onSubmit={verifyOtp}
          >
            <input
              type="text"
              placeholder="Enter Here"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black" onChange={(e)=>setOtp(e.target.value)} value={otp}
            />

            <button
              type="submit"
              className="w-full bg-black text-white py-2 rounded-md"
              disabled={loading}
            >
              {loading ? <ClipLoader color="white"/>: "Verify OTP"}
            </button>
          </form>

          <div
            className="text-sm text-center mt-4 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}

      {/* STEP 3 - RESET PASSWORD */}
      {step === 3 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          
          <h2 className="text-2xl font-bold mb-4 text-center">
            Reset Your Password
          </h2>

          <p className="text-sm text-gray-500 text-center mb-4">
            Enter a new password below to regain access.
          </p>

          <form className="space-y-4" onSubmit={resetPass}>
            <input
              type="password"
              placeholder="Enter new password"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black" onChange={(e)=>setNewPassword(e.target.value)} value={newPassword}
            />

            <input
              type="password"
              placeholder="Re-enter new password"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black" onChange={(e)=>setConfirmPassword(e.target.value)} value={confirmPassword}
            />

            <button
              type="submit"
              className="w-full bg-black text-white py-2 rounded-md"
              disabled={loading}
            >
              {loading ? <ClipLoader color="white"/> : "Reset Password"}
            </button>
          </form>

          <div
            className="text-sm text-center mt-4 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}

    </div>
  );
}

export default ForgetPassword;
