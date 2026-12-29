"use client";

import React, { useEffect, useState } from "react";

const VARIANT_CLASSES = {
  header:
    "h-9 w-full rounded-xl bg-[#F8FAFC] pl-9 pr-3 font-delight text-[13px] text-[#0F172A] placeholder-[#94A3B8] border border-transparent focus:border-[#CBD5E1] focus:bg-white focus:outline-none transition-colors",
  card:
    "h-11 w-full rounded-[12px] bg-white pl-10 pr-4 font-delight text-[13px] font-normal text-[#0F172A] placeholder-[#B8C0CC] border border-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] focus:border-[#CBD5E1] focus:outline-none transition-colors",
};

/**
 * Common reusable SearchField component shared across Header and page filter bars.
 * Runs a single typewriter animation (type -> delete -> type) once on page entry.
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

  const [charCount, setCharCount] = useState(0);
  // phase: "typing" | "deleting" | "final" | "done"
  const [phase, setPhase] = useState("typing");

  useEffect(() => {
    if (value || !placeholder || phase === "done") return;

    let delay = phase === "deleting" ? 45 : 70;
    if (phase === "typing" && charCount === placeholder.length) {
      delay = 1000;
    } else if (phase === "deleting" && charCount === 0) {
      delay = 300;
    }

    const timer = setTimeout(() => {
      if (phase === "typing") {
        if (charCount < placeholder.length) {
          setCharCount((c) => c + 1);
        } else {
          setPhase("deleting");
        }
      } else if (phase === "deleting") {
        if (charCount > 0) {
          setCharCount((c) => c - 1);
        } else {
          setPhase("final");
        }
      } else if (phase === "final") {
        if (charCount < placeholder.length) {
          setCharCount((c) => c + 1);
        } else {
          setPhase("done");
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, phase, placeholder, value]);

  const animatedPlaceholder =
    value || phase === "done" ? placeholder : placeholder.slice(0, charCount);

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
        placeholder={animatedPlaceholder}
        className={`${VARIANT_CLASSES[variant] || VARIANT_CLASSES.header} ${inputClassName}`}
        {...props}
      />
    </div>
  );
}
