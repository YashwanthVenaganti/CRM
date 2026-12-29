"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { axiosGet } from "@/Axios";
import SearchField from "@/Components/common/SearchField";

const subscribeUser = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const getStoredUserJson = () => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("crm_user") || "";
};

/**
 * Common Header component shared across all CRM screens.
 */
export default function Header({
  searchValue = "",
  onSearchChange,
  onOpenMobileMenu,
  desktopSidebarOpen = true,
  userName,
  unreadCount = 0,
}) {
  const router = useRouter();
  const userJson = useSyncExternalStore(subscribeUser, getStoredUserJson, () => "");
  const [fetchedUnread, setFetchedUnread] = useState(0);
  const prevUnreadRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("crm_token");
    if (!token) return;

    let mounted = true;
    const fetchUnread = async () => {
      try {
        const res = await axiosGet("/notifications/unread-count");
        const count = res?.data?.unreadCount;
        if (mounted && typeof count === "number") {
          const prevCount = prevUnreadRef.current;
          prevUnreadRef.current = count;
          setFetchedUnread(count);

          if (
            prevCount !== null &&
            count > prevCount &&
            "Notification" in window &&
            window.Notification.permission === "granted"
          ) {
            try {
              const latestRes = await axiosGet("/notifications", { limit: 1, isRead: false });
              const rows = latestRes?.data?.notifications || latestRes?.data || [];
              const latest = Array.isArray(rows) ? rows[0] : null;
              if (latest && latest.metadata?.browserPush !== false) {
                new window.Notification(latest.title || "CRM Notification", {
                  body: latest.message || "You have a new CRM notification.",
                });
              }
            } catch {
              // Ignore push fetch failures
            }
          }
        }
      } catch {
        // Ignore if unauthenticated or missing permission
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    window.addEventListener("focus", fetchUnread);
    window.addEventListener("notifications-updated", fetchUnread);
    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener("focus", fetchUnread);
      window.removeEventListener("notifications-updated", fetchUnread);
    };
  }, [userJson]);

  const badgeCount = unreadCount > 0 ? unreadCount : fetchedUnread;

  let parsedUser = null;
  if (userJson) {
    try {
      parsedUser = JSON.parse(userJson);
    } catch {
      parsedUser = null;
    }
  }

  const fullName = parsedUser
    ? `${parsedUser.firstName || ""} ${parsedUser.lastName || ""}`.trim()
    : "";
  const displayRoleOrName =
    userName ||
    fullName ||
    parsedUser?.email?.split("@")[0] ||
    "User";
  const initials = displayRoleOrName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md px-4 sm:px-6 pt-3 pb-2">
      <div
        style={{
          border: "0.2px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(90deg, #00E26D 0%, #FFFFFF 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
        className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl px-3 sm:px-4 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
      >
        {/* Left: Menu toggle (mobile/tablet always, desktop when sidebar is closed) + Search input */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className={`${
              desktopSidebarOpen ? "flex lg:hidden" : "flex"
            } h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 9h16" />
              <path d="M10 15h10" />
            </svg>
          </button>

          <SearchField
            value={searchValue}
            onChange={onSearchChange}
            placeholder="Search anything..."
            variant="header"
            className="flex-1"
          />
        </div>

        {/* Right: Notification Bell + Executive Profile Pill */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/notifications")}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#021B3A] text-white hover:bg-[#052954] transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {badgeCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00C853] px-1 text-[10px] font-bold text-white">
                {badgeCount > 99 ? "99+" : badgeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => router.push("/settings")}
            className="flex h-9 items-center gap-2 rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] pl-1.5 pr-2.5 hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1E293B] to-[#475569] text-[10px] font-bold text-white">
              {initials}
            </span>
            <span className="hidden sm:inline text-[14px] font-semibold text-[#1E293B]">
              {displayRoleOrName}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
