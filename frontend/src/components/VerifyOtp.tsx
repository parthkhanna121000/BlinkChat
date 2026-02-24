"use client";

import axios from "axios";
import { ArrowRight, ChevronLeft, Loader2, Lock } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

import Loading from "./Loading";
import { useAppData, user_service } from "@/src/context/AppContext";

const VerifyOtp = () => {
  const {
    isAuth,
    setIsAuth,
    setUser,
    loading: userLoading,
    fetchChats,
    fetchUsers,
  } = useAppData();

  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState<string>("");
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const router = useRouter();
  const searchParams = useSearchParams();

  const email: string = searchParams.get("email") || "";

  useEffect(() => {
    if (isAuth) router.replace("/chat");
    else if (!email) router.replace("/login");
  }, [isAuth, email, router]);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(t);
  }, [error]);

  const handleInputChange = (index: number, value: string) => {
    value = value.replace(/\D/g, "").trim();
    if (!value) return;

    const newOtp = [...otp];
    newOtp[index] = value[0];
    setOtp(newOtp);
    setError("");

    if (index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (otp[index]) {
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6)
      .split("");

    const newOtp = [...otp];
    digits.forEach((digit, idx) => {
      newOtp[idx] = digit;
      if (inputRefs.current[idx]) inputRefs.current[idx]!.value = digit;
    });

    setOtp(newOtp);
    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const otpString = otp.join("");

    if (otpString.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError("");

    const url = `${user_service}/api/v1/verify`;

    // ── Log exactly what we're sending ───────────────────────────────
    console.log("🔗 URL:", url);
    console.log("📦 Payload:", { email: email.toLowerCase(), otp: otpString });

    try {
      const { data } = await axios.post(
        url,
        { email: email.toLowerCase(), otp: otpString },
        {
          timeout: 10000,
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("✅ Success:", data);
      toast.success(data.message);

      Cookies.set("token", data.token, {
        expires: 15,
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });

      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      setUser(data.user);
      setIsAuth(true);
      fetchChats();
      fetchUsers();
    } catch (err: any) {
      // ── This now shows the REAL backend message ───────────────────
      const responseData = err.response?.data;
      const status = err.response?.status;

      console.error("❌ Status:", status);
      console.error("❌ Backend response data:", JSON.stringify(responseData, null, 2));
      console.error("❌ Error code:", err.code);

      let message = "Something went wrong. Please try again.";

      if (err.code === "ERR_NETWORK") {
        message = `Cannot reach server at "${user_service}". Is your backend running?`;
      } else if (err.code === "ECONNABORTED") {
        message = "Request timed out. Please try again.";
      } else if (status === 400) {
        // ✅ Properly extract backend 400 error message
        message =
          responseData?.message ||
          responseData?.error ||
          (typeof responseData === "string" ? responseData : null) ||
          "Invalid request. Please check your OTP.";
      } else if (status === 401) {
        message = "OTP expired or incorrect. Please request a new one.";
      } else if (status === 404) {
        message = "User not found. Please register again.";
      } else if (status === 500) {
        message = "Server error. Please try again later.";
      } else if (responseData?.message) {
        message = responseData.message;
      }

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    setError("");

    try {
      const { data } = await axios.post(
        `${user_service}/api/v1/login`,
        { email: email.toLowerCase() },
        { timeout: 10000, headers: { "Content-Type": "application/json" } }
      );

      toast.success(data.message || "OTP Sent!");
      setTimer(60);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      const message =
        err.code === "ERR_NETWORK"
          ? `Cannot reach server. Is your backend running on ${user_service}?`
          : err.response?.data?.message || "Could not resend OTP. Try again later.";

      setError(message);
      toast.error(message);
    } finally {
      setResendLoading(false);
    }
  };

  if (userLoading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
          <div className="text-center mb-8 relative">
            <button
              className="absolute top-0 left-0 p-2 text-gray-300 hover:text-white"
              onClick={() => router.push("/login")}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="mx-auto w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
              <Lock size={40} className="text-white" />
            </div>

            <h1 className="text-4xl font-bold text-white mb-3">
              Verify Your Email
            </h1>
            <p className="text-gray-300 text-lg">
              We have sent a 6-digit code to
            </p>
            <p className="text-blue-400 font-medium">{email}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-4 text-center">
                Enter your 6 digit OTP
              </label>
              <div className="flex justify-center space-x-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    aria-label={`OTP digit ${index + 1}`}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={loading}
                    className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-600 rounded-lg bg-gray-700 text-white focus:border-blue-500 outline-none focus:ring focus:ring-blue-500 disabled:opacity-50"
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-900/50 border border-red-700 rounded-lg p-3">
                <p className="text-red-300 text-sm text-center">{error}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Verify</span>
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm mb-4">
              Didn't receive the code?
            </p>
            {timer > 0 ? (
              <p className="text-gray-400 text-sm">
                Resend code in{" "}
                <span className="text-blue-400 font-bold">{timer}</span> seconds
              </p>
            ) : (
              <button
                className="text-blue-400 hover:text-blue-300 font-medium text-sm disabled:opacity-50"
                disabled={resendLoading}
                onClick={handleResendOtp}
              >
                {resendLoading ? "Sending..." : "Resend Code"}
              </button>
            )}
          </div>

          {/* Dev helper — remove before deploying */}
          {process.env.NODE_ENV === "development" && (
            <p className="text-xs text-gray-600 text-center mt-4">
              API: {user_service || "⚠️ NEXT_PUBLIC_USER_SERVICE not set"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
