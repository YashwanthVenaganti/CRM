"use client";

import React from "react";

const SOURCES = [
  { name: "Website", count: "04", variant: "dark", icon: "globe", gridClass: "sm:col-start-1 sm:col-span-11" },
  { name: "Facebook Ads", count: "03", variant: "mint", icon: "facebook", gridClass: "sm:col-start-13 sm:col-span-12" },
  { name: "Google Ads", count: "03", variant: "neutral", icon: "google", gridClass: "sm:col-start-2 sm:col-span-9" },
  { name: "Referral", count: "04", variant: "neutral", icon: "referral", gridClass: "sm:col-start-13 sm:col-span-10" },
  { name: "Whatsapp", count: "03", variant: "neutral", icon: "whatsapp", gridClass: "sm:col-start-3 sm:col-span-10" },
  { name: "Walk-In Enquiry", count: "04", variant: "mint", icon: "walkin", gridClass: "sm:col-start-13 sm:col-span-11" },
  { name: "Landing Page", count: "03", variant: "mint", icon: "landing", gridClass: "sm:col-start-1 sm:col-span-11" },
  { name: "Phone Enquiry", count: "03", variant: "dark", icon: "phone", gridClass: "sm:col-start-13 sm:col-span-12" },
];

function SourceIcon({ type }) {
  switch (type) {
    case "globe":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00C853] text-white">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18" />
          </svg>
        </span>
      );
    case "facebook":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0F172A] text-[13px] font-extrabold shadow-2xs">
          f
        </span>
      );
    case "google":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-2xs">
          <svg width="13" height="13" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
            <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.3 0 10.6 0 12s.6 3.7 1.6 5.6l3.7-2.8z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z" />
          </svg>
        </span>
      );
    case "referral":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#1E293B] shadow-2xs">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9.5" cy="8" r="3.5" />
            <path d="M3 19c0-3 2.5-5 6.5-5s6.5 2 6.5 5" />
            <path d="M18 11h4M20 9v4" />
          </svg>
        </span>
      );
    case "whatsapp":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-2xs">
          <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#22C55E] text-white">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
          </span>
        </span>
      );
    case "walkin":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#1E293B] shadow-2xs">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="15" cy="7" r="2.5" />
            <path d="M7 17h3a3 3 0 0 0 3-3v-1a2 2 0 0 1 2-2h1" />
            <circle cx="6" cy="17" r="1.5" />
          </svg>
        </span>
      );
    case "landing":
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0F172A] shadow-2xs">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
          </svg>
        </span>
      );
    case "phone":
    default:
      return (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00C853] text-white">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </span>
      );
  }
}

export default function LeadSourceCard({ sources = [] }) {
  const countsByName = new Map();
  if (Array.isArray(sources)) {
    sources.forEach((s) => {
      const key = String(s?.name || s?.sourceName || "").trim().toLowerCase();
      if (!key) return;
      const count = Array.isArray(s.leads)
        ? s.leads.length
        : Number(s.count ?? s.leadCount ?? 0);
      countsByName.set(key, count);
    });
  }

  const items = SOURCES.map((template) => {
    const key = template.name.toLowerCase();
    const matchedCount = countsByName.get(key) ?? 0;
    return {
      ...template,
      count: String(matchedCount).padStart(2, "0"),
    };
  });

  return (
    <div className="crm-card p-4 flex flex-col justify-between overflow-hidden h-full min-h-[285px]">
      <p className="mb-3 font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
        Lead Source Analytics
      </p>

      <div className="relative flex-1 flex items-center">
        <div className="pointer-events-none absolute inset-0 grid grid-cols-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-full border-r border-dashed border-[#E2E8F0]/75 first:border-l first:border-dashed first:border-[#E2E8F0]/75"
            />
          ))}
        </div>

        <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-24 gap-x-1.5 gap-y-2.5 py-1">
          {items.map((source) => {
            const styleClass =
              source.variant === "dark"
                ? "bg-[#002B4D] text-white shadow-xs"
                : source.variant === "mint"
                  ? "bg-[#E2FFF0] text-[#0F172A]"
                  : "bg-[#F7F8FA] text-[#0F172A]";

            const countClass =
              source.variant === "dark" ? "text-white/95" : "text-[#0F172A]";

            return (
              <div
                key={source.name}
                className={`${source.gridClass} flex items-center justify-between rounded-full px-2 py-1.5 transition-transform hover:scale-[1.01] ${styleClass}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <SourceIcon type={source.icon} />
                  <span className="truncate font-delight text-[14px] font-normal leading-none tracking-normal">
                    {source.name}
                  </span>
                </div>
                <span
                  className={`pl-2 pr-1.5 text-right font-delight text-[14px] font-normal leading-none tracking-normal ${countClass}`}
                >
                  {source.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
