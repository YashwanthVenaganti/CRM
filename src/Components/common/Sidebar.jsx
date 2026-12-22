
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

const DASHBOARD_ITEMS = [
  { id: "admin", label: "Admin", icon: "key" },
  { id: "executive", label: "Executive", icon: "user-badge" },
  { id: "marketing", label: "Marketing", icon: "megaphone" },
  { id: "management", label: "Management", icon: "briefcase" },
];

const PIPELINE_ITEMS = [
  { id: "all-leads", label: "All Leads", icon: "grid-list" },
  { id: "add-lead", label: "Add Lead", icon: "user-plus" },
  { id: "import", label: "Import", icon: "import" },
  { id: "list", label: "List", icon: "list" },
  { id: "pipeline-config", label: "Pipeline Config", icon: "sliders" },
];

function NavIcon({ name, active }) {
  const stroke = active ? "#FFFFFF" : "#64748B";

  switch (name) {
    case "key":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7.5" cy="15.5" r="5.5" />
          <path d="m21 2-9.6 9.6" />
          <path d="m15.5 7.5 3 3L22 7l-3-3" />
        </svg>
      );

    case "user-badge":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.8-3.5 5-5 8-5s6.2 1.5 8 5" />
        </svg>
      );

    case "megaphone":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 11 18-5v12L3 13v-2z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </svg>
      );

    case "briefcase":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M12 16v4" />
          <path d="M8 20h8" />
        </svg>
      );

    case "grid-list":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );

    case "user-plus":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M12 8v6" />
          <path d="M9 11h6" />
        </svg>
      );

    case "import":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12" />
          <path d="m8 11 4 4 4-4" />
          <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      );

    case "list":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      );

    case "sliders":
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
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
        <div className="text-[14px] font-bold tracking-tight text-[#0F172A]">
          WTW
        </div>
        <div className="text-[10.5px] font-medium text-[#94A3B8]">
          Lead CRM
        </div>
      </div>
    </div>
  );
}

// Reusable navigation item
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
      className={`
        flex w-full items-center gap-2.5
        rounded-xl px-3 py-2.5
        border border-transparent
        cursor-pointer
        transition-all duration-200
        ${
          highlighted
            ? "bg-[linear-gradient(90deg,#0E71C4_0%,#002340_67.05%)] text-white shadow-[0_6px_14px_rgba(3,33,70,0.22)]"
            : "bg-transparent text-[#000000] hover:text-white"
        }
      `}
    >
      <NavIcon name={item.icon} active={highlighted} />

      <span
        className={`
          font-delight text-[16px] leading-none tracking-normal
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
 */
export default function Sidebar({
  activeItem = "admin",
  onSelectItem,
  mobileOpen = false,
  onCloseMobile,
}) {
  const router = useRouter();
  const [dashboardOpen, setDashboardOpen] = useState(true);
  const [pipelineOpen, setPipelineOpen] = useState(true);

  const handleSelect = (id) => {
    if (onSelectItem) onSelectItem(id);
    if (id === "admin") router.push("/");
    if (id === "all-leads") router.push("/all-leads");
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <aside className="flex h-full w-full flex-col border-r border-[#EEF2F6] bg-white select-none">

      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-4">
        <WtwLogo />

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Toggle sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 9h16" />
            <path d="M10 15h10" />
          </svg>
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">

        {/* Dashboard Group */}
        <div>
          <button
            type="button"
            onClick={() => setDashboardOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-2 py-1.5 cursor-pointer"
          >
            <span className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#00000040]">
              Dashboard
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
              className={`transition-transform duration-150 ${
                dashboardOpen ? "rotate-180" : ""
              }`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {dashboardOpen && (
            <div className="mt-1.5 space-y-1">
              {DASHBOARD_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="pb-0.5"
                  style={
                    activeItem === item.id
                      ? undefined
                      : { borderBottom: "0.4px solid #00000026" }
                  }
                >
                  <NavigationItem
                    item={item}
                    isActive={activeItem === item.id}
                    onClick={() => handleSelect(item.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Leads & Pipeline Group */}
        <div>
          <button
            type="button"
            onClick={() => setPipelineOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-2 py-1.5 cursor-pointer"
          >
            <span className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#00000040]">
              Leads &amp; Pipeline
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
              className={`transition-transform duration-150 ${
                pipelineOpen ? "rotate-180" : ""
              }`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {pipelineOpen && (
            <div className="mt-1.5 space-y-1">
              {PIPELINE_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="pb-0.5"
                  style={
                    activeItem === item.id
                      ? undefined
                      : { borderBottom: "0.4px solid #00000026" }
                  }
                >
                  <NavigationItem
                    item={item}
                    isActive={activeItem === item.id}
                    onClick={() => handleSelect(item.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </div>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#021B3A]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />

          <div className="relative z-10 h-full w-64 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
