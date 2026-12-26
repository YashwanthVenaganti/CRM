"use client";

import React, { useEffect } from "react";

/**
 * Common reusable Modal dialog matching the developed CRM card styling.
 */
export default function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = "max-w-xl",
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#021B3A]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 flex max-h-[90vh] w-full ${maxWidthClass} flex-col rounded-[16px] border border-[#EEF2F6] bg-white shadow-[0px_12px_45px_rgba(2,27,58,0.18)]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] px-6 py-4">
          <div>
            <h2 className="font-delight text-[18px] font-semibold text-[#0F172A]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 font-delight text-[12.5px] text-[#64748B]">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 font-delight">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#F1F5F9] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
