"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { axiosGet, axiosPost } from "@/Axios";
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

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [imageMissing, setImageMissing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [superAdminExists, setSuperAdminExists] = useState(true);

  useEffect(() => {
    let mounted = true;
    const checkSuperAdmin = async () => {
      try {
        const res = await axiosGet("/auth/super-admin-exists");
        if (!mounted) return;
        const exists = Boolean(res?.data?.exists);
        setSuperAdminExists(exists);
        if (!exists) {
          router.replace("/register");
        }
      } catch {
        // Keep login form visible if backend is unreachable
      }
    };
    checkSuperAdmin();
    return () => {
      mounted = false;
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosPost("/auth/login", { email, password });
      if (res?.data?.token) {
        localStorage.setItem("crm_token", res.data.token);
        localStorage.setItem("crm_user", JSON.stringify(res.data.user || {}));
        showSnackbar("Login successful.", "success");
        router.push("/");
      } else {
        showSnackbar(res?.message || "Login failed. Please try again.", "error");
      }
    } catch (err) {
      showSnackbar(
        err.response?.data?.message ||
          err.message ||
          "Invalid email or password.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[58%_42%] bg-white font-delight">
      {/* Left Side Image Panel (replace /login-bg.png in public/ with your image) */}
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

      {/* Right Side Login Form Panel */}
      <div className="flex min-h-screen flex-col justify-between bg-white px-7 py-8 sm:px-12 lg:px-14">
        {/* Brand Header */}
        <div>
          <WtwLogo />
        </div>

        {/* Center Form */}
        <div className="mx-auto w-full max-w-[400px] py-10">
          <h1 className="text-[28px] sm:text-[32px] font-normal leading-[1.2] tracking-tight text-[#0F172A]">
            Welcome, Login to Your
            <br />
            Account
          </h1>
          <p className="mt-2.5 text-[12.5px] font-normal text-[#94A3B8]">
            Fill in your details to begin your journey with WTW
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-[13px] font-normal text-[#0F172A]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="h-12 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] px-4 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-[13px] font-normal text-[#0F172A]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••••••••"
                  className="h-12 w-full rounded-[8px] border border-transparent bg-[#F5F5F5] pl-4 pr-11 text-[13.5px] text-[#0F172A] placeholder-[#BDBDBD] focus:border-[#0086FF] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0F172A] hover:text-[#0066CC] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <Link
                  href="/register"
                  className="text-[12px] text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC]"
                >
                  register
                </Link>
                <Link
                  href="/forgot-password"
                  className="text-[12px] text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC]"
                >
                  forgot password?
                </Link>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                background: "linear-gradient(90deg, #0086FF 0%, #001E39 100%)",
              }}
              className="h-12 w-full rounded-[8px] text-[14px] font-medium text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {!superAdminExists && (
              <p className="pt-1 text-center text-[12px] text-[#94A3B8]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="text-[#0F172A] underline underline-offset-2 hover:text-[#0066CC]"
                >
                  Sign-up
                </Link>
              </p>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="text-[11.5px] text-[#94A3B8]">
          &copy; 2025 WTW. All rights reserve
        </div>
      </div>
    </div>
  );
}
