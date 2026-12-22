"use client";

import React from "react";

const VARIANT_CLASSES = {
  header:
    "h-9 w-full rounded-xl bg-[#F8FAFC] pl-9 pr-3 font-delight text-[13px] text-[#0F172A] placeholder-[#94A3B8] border border-transparent focus:border-[#CBD5E1] focus:bg-white focus:outline-none transition-colors",
  card:
    "h-11 w-full rounded-[12px] bg-white pl-10 pr-4 font-delight text-[13px] font-normal text-[#0F172A] placeholder-[#B8C0CC] border border-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] focus:border-[#CBD5E1] focus:outline-none transition-colors",
};

/**
 * Common reusable SearchField component shared across Header and page filter bars.
 */
export default function SearchField({
  value = "",
  onChange,
  placeholder = "Search...",
  variant = "header",
  className = "",
  inputClassName = "",
  ...props
}) {
  const iconColor = variant === "card" ? "#B8C0CC" : "#94A3B8";
  const iconLeftClass = variant === "card" ? "left-3.5" : "left-3";

  return (
    <div className={`relative w-full ${className}`}>
      <span
        className={`pointer-events-none absolute ${iconLeftClass} top-1/2 -translate-y-1/2`}
        style={{ color: iconColor }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={`${VARIANT_CLASSES[variant] || VARIANT_CLASSES.header} ${inputClassName}`}
        {...props}
      />
    </div>
  );
}
