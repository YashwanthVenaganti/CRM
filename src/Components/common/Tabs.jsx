"use client";

import React from "react";

/**
 * Common reusable segmented Tabs bar matching the developed UI button colors and hover states.
 */
export default function Tabs({
  options = [],
  value,
  onChange,
  variant = "default",
  className = "",
}) {
  const isDark = variant === "dark";

  return (
    <div
      className={`inline-flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl shadow-[0px_4px_35px_0px_#D2D2D240] ${
        isDark
          ? "bg-gradient-to-r from-[#0255A5] via-[#013972] to-[#011B38] px-3 py-2.5"
          : "bg-white p-1.5 border border-[#EEF2F6]"
      } ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={(e) => {
              e.currentTarget.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "center",
              });
              onChange?.(opt.value);
            }}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg font-delight text-[13px] transition-all duration-150 cursor-pointer ${
              isDark
                ? `px-4 py-2 ${
                    active
                      ? "bg-white font-medium text-[#0F172A] shadow-sm"
                      : "bg-transparent font-normal text-[#93C5FD]/80 hover:bg-white/10 hover:text-white"
                  }`
                : `px-3.5 py-2 font-normal ${
                    active
                      ? "bg-[#00213E] text-white shadow-sm"
                      : "bg-transparent text-[#475569] hover:bg-[#00213E] hover:text-white"
                  }`
            }`}
          >
            {isDark && active && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
            )}
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isDark
                    ? active
                      ? "bg-[#EEF6FF] text-[#0B63B8]"
                      : "bg-white/15 text-white"
                    : active
                    ? "bg-white/15 text-white"
                    : "bg-[#EEF6FF] text-[#0B63B8]"
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
