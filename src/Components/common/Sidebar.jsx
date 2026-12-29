"use client";

import React, { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { axiosPost } from "@/Axios";
import { showSnackbar } from "@/Components/common/Snackbar";
import { canAccessPath, hasUserPermissionsLoaded } from "@/utils/authUser";

const subscribeUser = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const getStoredUserJson = () => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("crm_user") || "";
};

const SIDEBAR_SCROLL_KEY = "wtw_sidebar_scroll_top";
const SIDEBAR_GROUPS_KEY = "wtw_sidebar_open_groups";
const DEFAULT_OPEN_GROUPS = {
  overview: true,
  leads: true,
  sales: true,
  administration: true,
};

const NAV_GROUPS = [
  {
    id: "overview",
    label: "Overview",
    items: [{ id: "admin", label: "Dashboard", href: "/", icon: "key" }],
  },
  {
    id: "leads",
    label: "Leads",
    items: [
      { id: "all-leads", label: "All Leads", href: "/all-leads", icon: "grid-list" },
      { id: "pipeline", label: "Sales Pipeline", href: "/pipeline", icon: "kanban" },
      { id: "follow-ups", label: "Follow-ups", href: "/follow-ups", icon: "phone-call" },
      { id: "tasks", label: "Tasks & Activities", href: "/tasks", icon: "check-square" },
      { id: "calendar", label: "Calendar", href: "/calendar", icon: "calendar" },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { id: "contacts", label: "Contacts & Companies", href: "/contacts", icon: "contacts" },
      { id: "deals", label: "Deals & Opportunities", href: "/deals", icon: "handshake" },
      { id: "quotations", label: "Quotations", href: "/quotations", icon: "file-text" },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      { id: "team", label: "Team & Employees", href: "/team", icon: "building" },
      { id: "roles", label: "Roles & Permissions", href: "/roles", icon: "shield" },
      { id: "settings", label: "Settings", href: "/settings", icon: "sliders" },
    ],
  },
];

function NavIcon({ name, active }) {
  const stroke = active ? "#FFFFFF" : "#B8B8B8";

  switch (name) {
    case "key":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7.5" cy="12" r="4.5" />
          <path d="M12 12h9" />
          <path d="M18 12v3.5" />
          <path d="M21 12v2.5" />
        </svg>
      );
    case "dashboard":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      );
    case "grid-list":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "kanban":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M8 7v7M12 7v4M16 7v9" />
        </svg>
      );
    case "phone-call":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "check-square":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344" />
          <path d="m9 11 3 3L22 4" />
        </svg>
      );
    case "calendar":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 2v4M16 2v4" />
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M3 10h18" />
        </svg>
      );
    case "contacts":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <circle cx="12" cy="11" r="3" />
          <path d="M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case "handshake":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m11 17 2 2a1 1 0 1 0 3-3" />
          <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
          <path d="m21 3 1 11h-2" />
          <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
          <path d="M3 4h8" />
        </svg>
      );
    case "file-text":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 1.4.6l4 4a2 2 0 0 1 .6 1.4V20a2 2 0 0 1-2 2Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "user-check":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="8" r="4" />
          <path d="M2 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5" />
          <path d="m16 11 2 2 4-4" />
        </svg>
      );
    case "building":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
          <path d="M6 10H4a2 2 0 0 0-2 2v9h18v-9a2 2 0 0 0-2-2h-2" />
          <path d="M10 8h4M10 12h4M10 21v-3a2 2 0 0 1 4 0v3" />
        </svg>
      );
    case "shield":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "sliders":
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="9" cy="6" r="2" fill={active ? "#032146" : "#FFFFFF"} />
          <circle cx="15" cy="12" r="2" fill={active ? "#032146" : "#FFFFFF"} />
          <circle cx="10" cy="18" r="2" fill={active ? "#032146" : "#FFFFFF"} />
        </svg>
      );
  }
}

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
        <div className="text-[16px] font-bold tracking-tight text-[#0F172A]">
          WTW
        </div>
        <div className="text-[10.5px] font-medium text-[#94A3B8]">
          Lead CRM
        </div>
      </div>
    </div>
  );
}

function NavigationItem({ item, isActive, onClick }) {
  const [isHovered, setIsHovered] = useState(false);
  const highlighted = isActive || isHovered;

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-current={isActive ? "page" : undefined}
      style={{
        background: highlighted
          ? "linear-gradient(90deg, #0086FF 0%, #001E39 100%)"
          : "transparent",
        borderBottom: highlighted
          ? "0.5px solid #FFFFFF"
          : "0.5px solid transparent",
        transform: "rotate(0deg)",
      }}
      className={`
        flex w-full max-w-[270px] h-[54px] items-center gap-2.5
        rounded-[8px] px-3 opacity-100
        cursor-pointer text-left
        transition-all duration-200
        ${
          highlighted
            ? "text-white shadow-[0_6px_14px_rgba(3,33,70,0.22)]"
            : "text-[#000000] hover:text-white"
        }
      `}
    >
      <span className="shrink-0">
        <NavIcon name={item.icon} active={highlighted} />
      </span>

      <span
        className={`
          truncate font-delight text-[14.5px] leading-none tracking-normal
          ${highlighted ? "font-bold text-white" : "font-normal text-[#000000]"}
        `}
      >
        {item.label}
      </span>
    </button>
  );
}

/**
 * Common Sidebar component shared across all CRM screens.
 * Follows the wireframe module hierarchy (without Marketing & Insights) and replaces Lead Management with All Leads.
 */
export default function Sidebar({
  activeItem,
  onSelectItem,
  mobileOpen = false,
  onCloseMobile,
  desktopOpen = true,
  onCloseDesktop,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const navRef = useRef(null);
  const userJson = useSyncExternalStore(subscribeUser, getStoredUserJson, () => "");

  let parsedUser = null;
  if (userJson) {
    try {
      parsedUser = JSON.parse(userJson);
    } catch {
      parsedUser = null;
    }
  }

  const permissionsReady = hasUserPermissionsLoaded(parsedUser);
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: permissionsReady
      ? group.items.filter((item) => canAccessPath(parsedUser, item.href))
      : group.items,
  })).filter((group) => group.items.length > 0);

  const [openGroups, setOpenGroups] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_OPEN_GROUPS;
    try {
      const stored = window.sessionStorage.getItem(SIDEBAR_GROUPS_KEY);
      return stored ? { ...DEFAULT_OPEN_GROUPS, ...JSON.parse(stored) } : DEFAULT_OPEN_GROUPS;
    } catch {
      return DEFAULT_OPEN_GROUPS;
    }
  });

  useLayoutEffect(() => {
    if (!navRef.current) return;
    try {
      const storedScroll = window.sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
      if (storedScroll !== null) {
        navRef.current.scrollTop = Number(storedScroll) || 0;
      }
    } catch {
      // Ignore storage errors
    }
  }, [mobileOpen, desktopOpen]);

  const resolvedActive = (() => {
    if (activeItem) return activeItem;
    if (pathname === "/") return "admin";
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (item.href !== "/" && pathname?.startsWith(item.href)) {
          return item.id;
        }
      }
    }
    return "admin";
  })();

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [groupId]: !prev[groupId] };
      try {
        window.sessionStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleSelect = (item) => {
    if (navRef.current) {
      try {
        window.sessionStorage.setItem(
          SIDEBAR_SCROLL_KEY,
          String(navRef.current.scrollTop)
        );
      } catch {
        // Ignore storage errors
      }
    }
    onSelectItem?.(item.id);
    if (item.href) router.push(item.href);
    onCloseMobile?.();
  };

  const handleLogout = async () => {
    try {
      await axiosPost("/auth/logout", {});
    } catch {
      // Proceed with local logout even if token is already expired
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("crm_token");
        localStorage.removeItem("crm_user");
        window.dispatchEvent(new Event("storage"));
      }
      showSnackbar("Logged out successfully.", "success");
      onCloseMobile?.();
      router.replace("/login");
    }
  };

  const sidebarContent = (
    <aside className="flex h-full w-full flex-col border-r border-[#EEF2F6] bg-white select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-4">
        <WtwLogo />

        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onCloseDesktop?.();
          }}
          aria-label="Close sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 9h16" />
            <path d="M10 15h10" />
          </svg>
        </button>
      </div>

      {/* Navigation groups */}
      <nav
        ref={navRef}
        onScroll={(e) => {
          try {
            window.sessionStorage.setItem(
              SIDEBAR_SCROLL_KEY,
              String(e.currentTarget.scrollTop)
            );
          } catch {
            // Ignore storage errors
          }
        }}
        className="sidebar-scrollbar flex-1 space-y-4 overflow-y-auto px-3 py-4"
      >
        {visibleGroups.map((group) => {
          const isOpen = openGroups[group.id] ?? true;
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2 py-1.5 cursor-pointer"
              >
                <span className="font-delight text-[14px] font-normal leading-none tracking-normal text-[#00000040]">
                  {group.label}
                </span>

                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`text-[#64748B] transition-transform duration-150 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isOpen && (
                <div className="mt-1.5 space-y-1.5">
                  {group.items.map((item) => {
                    const isActive = resolvedActive === item.id;
                    return (
                      <div
                        key={item.id}
                        className="pb-1.5"
                        style={
                          isActive
                            ? undefined
                            : { borderBottom: "1.5px solid #00000026" }
                        }
                      >
                        <NavigationItem
                          item={item}
                          isActive={isActive}
                          onClick={() => handleSelect(item)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Logout footer */}
      <div className="border-t border-[#F1F5F9] p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full h-[48px] items-center gap-2.5 rounded-[8px] px-3 text-left text-[#DC2626] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span className="font-delight text-[14.5px] font-medium leading-none">
            Logout
          </span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar (collapsible) */}
      {desktopOpen && (
        <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
          {sidebarContent}
        </div>
      )}

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#021B3A]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[276px] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
