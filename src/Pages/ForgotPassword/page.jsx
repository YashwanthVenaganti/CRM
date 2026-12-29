"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { axiosPost } from "@/Axios";
import { showSnackbar } from "@/Components/common/Snackbar";

function WtwLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#011B38] via-[#033A74] to-[#0066CC] shadow-sm">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5.2v5.3M6.7 10.5h10.6M8.25 6.75l7.5 7.5M15.75 6.75l-7.5 7.5"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M12 14.3v4.7"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <div className="text-[14px] font-bold tracking-tight text-[#0F172A]">
          WTW
        </div>
        <div className="text-[10.5px] font-medium text-[#94A3B8]">
          Lead CRM
        </div>
      </div>
    </div>
  );
}

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState("email"); // "email" | "reset"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [imageMissing, setImageMissing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosPost("/auth/forgot-password", { email });
      showSnackbar(res?.message || "OTP sent to your email.", "success");
      setStep("reset");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message ||
          err.message ||
          "Unable to send OTP. Please check your email.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showSnackbar("Passwords do not match.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosPost("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      showSnackbar(res?.message || "Password reset successfully.", "success");
      router.push("/login?reset=1");
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showSnackbar(
        (Array.isArray(apiErrors) && apiErrors[0]?.message) ||
          err.response?.data?.message ||
          err.message ||
          "Unable to reset password.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[58%_42%] bg-white font-delight">
      {/* Left Side Image Panel */}
      <div className="relative hidden lg:block min-h-screen overflow-hidden bg-gradient-to-br from-[#D8ECE3] via-[#B4D8CF] to-[#A6C9DA]">
        {!imageMissing && (
          <Image
            src="/login-bg.png"
            alt="WTW Lead CRM"
            fill
            priority
            onError={() => setImageMissing(true)}
            className="object-cover object-center"
            sizes="(min-width: 1024px) 50vw, 0px"
          />
        )}
      </div>

      {/* Right Side Form Panel */}
      <div className="flex min-h-screen flex-col justify-between bg-white px-7 py-8 sm:px-12 lg:px-14">
        <div>
          <WtwLogo />
        </div>

        <div className="mx-auto w-full max-w-[400px] py-10">
          <h1 className="text-[28px] sm:text-[32px] font-normal leading-[1.2] tracking-tight text-[#0F172A]">
            {step === "email" ? "Forgot Your Password?" : "Verify OTP & Reset"}
          </h1>
          <p className="mt-2.5 text-[12.5px] font-normal text-[#94A3B8]">
            {step === "email"
              ? "Enter your registered email to receive a 6-digit OTP"
              : `Enter the 6-digit OTP sent to ${email} and choose a new password`}
          </p>

          {step === "email" ? (
            <form onSubmit={handleSendOtp} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-2 block text-[13px] font-normal text-[#0F172A]"
                >
                  Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="h-12 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] px-4 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background: "linear-gradient(90deg, #0086FF 0%, #001E39 100%)",
                }}
                className="h-12 w-full rounded-[8px] text-[14px] font-medium text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>

              <p className="pt-1 text-center text-[12px] text-[#94A3B8]">
                Remembered your password?{" "}
                <Link
                  href="/login"
                  className="text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC]"
                >
                  Login
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="mt-8 space-y-4">
              <div>
                <label
                  htmlFor="reset-otp"
                  className="mb-1.5 block text-[13px] font-normal text-[#0F172A]"
                >
                  6-Digit OTP
                </label>
                <input
                  id="reset-otp"
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="h-11 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] px-4 text-[13.5px] tracking-widest text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-new-password"
                  className="mb-1.5 block text-[13px] font-normal text-[#0F172A]"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="•••••••••••••"
                    className="h-11 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] pl-4 pr-11 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0F172A] hover:text-[#0066CC] transition-colors cursor-pointer"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="mb-1.5 block text-[13px] font-normal text-[#0F172A]"
                >
                  Confirm Password
                </label>
                <input
                  id="reset-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="•••••••••••••"
                  className="h-11 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] px-4 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  background: "linear-gradient(90deg, #0086FF 0%, #001E39 100%)",
                }}
                className="h-12 w-full rounded-[8px] text-[14px] font-medium text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>

              <div className="flex items-center justify-between pt-1 text-[12px] text-[#94A3B8]">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                  }}
                  className="text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC] cursor-pointer"
                >
                  Change email
                </button>
                <Link
                  href="/login"
                  className="text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC]"
                >
                  Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>

        <div className="text-[11.5px] text-[#94A3B8]">
          &copy; 2025 WTW. All rights reserve
        </div>
      </div>
    </div>
  );
}
