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
        className={`relative z-10 flex max-h-[90vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-[18px] border border-white/60 bg-[url('/background.png')] bg-cover bg-center bg-no-repeat shadow-[0px_20px_60px_rgba(2,27,58,0.30)]`}
      >
        <div className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#011B38] via-[#033A74] to-[#0066CC] px-6 py-4 text-white">
          <div>
            <h2 className="font-delight text-[18px] font-semibold text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-1 font-delight text-[12.5px] text-white/75">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white/85 backdrop-blur-md px-6 py-5 font-delight">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E8F0]/70 bg-white/80 backdrop-blur-md px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
