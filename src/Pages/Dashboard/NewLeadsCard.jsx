"use client";

import React from "react";

export default function NewLeadsCard({
  totalLeads,
  newLeads = 0,
  unassignedLeads = 0,
  assignedLeads = 0,
}) {
  const allLeadsCount = totalLeads ?? newLeads;
  const fmt = (n) => String(Number(n || 0)).padStart(2, "0");
  return (
    <div className="relative rounded-xl p-[1px] bg-gradient-to-bl from-[#6EE7B7]/80 via-[#EEF2F6] to-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] h-full min-h-[235px]">
      <div className="relative flex h-full w-full flex-col justify-between rounded-[11px] bg-white pt-4 overflow-hidden">
        <div className="px-5">
          <p className="text-[13px] font-medium text-[#B8C0CC]">New</p>
        </div>

        <div className="relative h-[186px] w-full">
          {/* Floating Pill 1: All Leads */}
          <div className="absolute left-[9%] top-[36%] z-20 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.06)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00E676]" />
            <span className="text-[12px] font-medium text-[#0F172A]">All Leads</span>
            <span className="h-3 w-[1px] bg-[#E2E8F0]" />
            <span className="text-[12px] font-medium text-[#B8C0CC]">{fmt(allLeadsCount)}</span>
          </div>

          {/* Floating Pill 2: Unassigned */}
          <div className="absolute left-[28.5%] top-[8%] z-20 inline-flex items-center gap-3 rounded-lg bg-gradient-to-r from-[#008F4C] via-[#004D29] to-[#003D20] px-3.5 py-1.5 shadow-[0_8px_20px_rgba(0,77,41,0.22)]">
            <span className="text-[12px] font-medium text-white">Unassigned</span>
            <span className="text-[12px] font-medium text-white/95">{fmt(unassignedLeads)}</span>
          </div>

          {/* Floating Pill 3: Assigned */}
          <div className="absolute right-[10%] top-[6%] z-20 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.06)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00E676]" />
            <span className="text-[12px] font-medium text-[#0F172A]">Assigned</span>
            <span className="h-3 w-[1px] bg-[#E2E8F0]" />
            <span className="text-[12px] font-medium text-[#B8C0CC]">{fmt(assignedLeads)}</span>
          </div>

          <svg viewBox="0 0 360 140" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="newGreenGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ECFDF5" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="newGreenCol" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.3" />
                <stop offset="45%" stopColor="#6EE7B7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ECFDF5" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <rect x="54" y="72" width="16" height="68" fill="url(#newGreenCol)" />
            <rect x="135" y="34" width="16" height="90" fill="url(#newGreenCol)" />
            <rect x="242" y="30" width="16" height="90" fill="url(#newGreenCol)" />

            <polygon
              points="0,138 96,104 128,74 198,48 274,80 360,22 360,140 0,140"
              fill="url(#newGreenGrad)"
            />

            <polyline
              points="0,138 96,104 128,74 198,48 274,80 360,22"
              fill="none"
              stroke="#34D399"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
