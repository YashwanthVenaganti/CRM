"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const SNACKBAR_EVENT = "wtw:snackbar";

const SnackbarContext = createContext({
  showSnackbar: () => {},
});

/**
 * Common standalone snackbar trigger usable from any file (components, Axios, helpers).
 * @param {string} message
 * @param {"success" | "error" | "info" | "warning"} type
 * @param {number} duration
 */
export const showSnackbar = (message, type = "info", duration = 3500) => {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(
    new CustomEvent(SNACKBAR_EVENT, {
      detail: { message, type, duration },
    })
  );
};

export const useSnackbar = () => useContext(SnackbarContext);

const TYPE_STYLES = {
  success: {
    bg: "bg-[#00213E] border-[#10B981]/50 text-white",
    dot: "bg-[#10B981]",
  },
  error: {
    bg: "bg-[#7F1D1D] border-[#F87171]/50 text-white",
    dot: "bg-[#F87171]",
  },
  warning: {
    bg: "bg-[#78350F] border-[#FBBF24]/50 text-white",
    dot: "bg-[#FBBF24]",
  },
  info: {
    bg: "bg-[#0F172A] border-[#38BDF8]/50 text-white",
    dot: "bg-[#38BDF8]",
  },
};

export function SnackbarProvider({ children }) {
  const [snacks, setSnacks] = useState([]);

  const dismiss = useCallback((id) => {
    setSnacks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addSnack = useCallback(
    (message, type = "info", duration = 3500) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setSnacks((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismiss(id);
      }, duration);
    },
    [dismiss]
  );

  useEffect(() => {
    const handler = (event) => {
      const { message, type, duration } = event.detail || {};
      addSnack(message, type, duration);
    };
    window.addEventListener(SNACKBAR_EVENT, handler);
    return () => window.removeEventListener(SNACKBAR_EVENT, handler);
  }, [addSnack]);

  return (
    <SnackbarContext.Provider value={{ showSnackbar: addSnack }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0"
      >
        {snacks.map((snack) => {
          const style = TYPE_STYLES[snack.type] || TYPE_STYLES.info;
          return (
            <div
              key={snack.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-normal shadow-[0_12px_30px_rgba(15,23,42,0.22)] backdrop-blur-sm transition-all ${style.bg}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                <span className="truncate whitespace-normal leading-snug">
                  {snack.message}
                </span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(snack.id)}
                aria-label="Close notification"
                className="shrink-0 rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </SnackbarContext.Provider>
  );
}
