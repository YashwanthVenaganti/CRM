"use client";

import React from "react";

/**
 * Common reusable Loader component styled with the project's brand palette
 * (#00213E deep navy, #0B63B8 blue, #00C853 green).
 */
export default function Loader({
  label = "Loading...",
  size = "md",
  fullScreen = false,
  className = "",
}) {
  const ringSizes = {
    sm: "h-5 w-5 border-2",
    md: "h-9 w-9 border-[3px]",
    lg: "h-12 w-12 border-[3.5px]",
  };

  const ringClass = ringSizes[size] || ringSizes.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 font-delight ${
        fullScreen ? "min-h-screen bg-[#F8FAFC]" : "py-10 px-4"
      } ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <span
          className={`inline-block animate-spin rounded-full border-[#CBE5FF] border-t-[#00213E] border-r-[#00C853] ${ringClass}`}
        />
      </div>
      {label && (
        <p className="text-[13px] font-medium text-[#00213E]/80">{label}</p>
      )}
    </div>
  );
}
