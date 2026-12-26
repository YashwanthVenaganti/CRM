"use client";

import React, { useEffect, useRef, useState } from "react";

const TRIGGER_VARIANTS = {
  dark: "h-11 rounded-[12px] bg-[#00213E] px-4 text-[13.5px] text-white shadow-[0px_4px_35px_0px_#D2D2D240] hover:bg-[#002D54]",
  light:
    "h-10 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]",
  compact:
    "h-8 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12.5px] text-[#0F172A] hover:bg-[#F8FAFC]",
};

/**
 * Common reusable Dropdown component matching the All Leads developed UI.
 */
export default function Dropdown({
  options = [],
  value,
  onChange,
  placeholder = "Select option",
  label,
  variant = "dark",
  align = "right",
  disabled = false,
  className = "",
  buttonClassName = "",
  buttonStyle,
  menuClassName = "",
  icon,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const normalized = options.map((opt) =>
    typeof opt === "string" ? { label: opt, value: opt } : opt
  );

  const selectedOption = normalized.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const variantClass = TRIGGER_VARIANTS[variant] || TRIGGER_VARIANTS.dark;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="mb-1.5 block font-delight text-[12.5px] font-normal text-[#475569]">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        style={buttonStyle}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 font-delight font-normal transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${variantClass} ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {icon && <span className="shrink-0">{icon}</span>}
          <span className="truncate">{displayLabel}</span>
        </span>

        {variant === "dark" ? (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00C853] text-white">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        ) : (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 text-[#64748B] transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        )}
      </button>

      {open && (
        <div
          className={`absolute z-30 mt-1.5 min-w-full w-full max-h-60 overflow-y-auto rounded-[12px] border border-[#EEF2F6] bg-white p-1.5 shadow-lg ${
            align === "left" ? "left-0" : "right-0"
          } ${menuClassName}`}
        >
          {normalized.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange?.(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-delight text-[12.5px] transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#00213E] text-white"
                    : "text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {opt.count !== undefined && (
                  <span
                    className={`ml-2 text-[11px] ${
                      isSelected ? "text-white/80" : "text-[#94A3B8]"
                    }`}
                  >
                    {opt.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
