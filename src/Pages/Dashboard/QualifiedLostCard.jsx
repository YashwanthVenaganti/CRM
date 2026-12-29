"use client";

import React from "react";

export default function QualifiedLostCard({
  qualifiedLeads = 0,
  lostLeads = 0,
  totalLeads = 0,
}) {
  const totalLostBars = 18;
  const activeLostBars = totalLeads > 0 ? Math.min(totalLostBars, Math.round((lostLeads / totalLeads) * totalLostBars)) : 0;
  const qualifiedPct = totalLeads > 0 ? Math.min(100, Math.round((qualifiedLeads / totalLeads) * 100)) : 0;
  const fmt = (n) => String(Number(n || 0)).padStart(2, "0");

  return (
    <div className="crm-card relative flex flex-col justify-between p-4 gap-4 h-full min-h-[285px]">
      {/* Top-right dark navy circle with white dashed ring */}
      <button
        type="button"
        aria-label="Qualified and lost status"
        className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#011C38] text-white hover:bg-[#052954] transition-colors cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="7.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeDasharray="3.2 2.4"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Qualified Section */}
      <div className="pt-8">
        <div className="flex items-center gap-2.5">
          <span className="font-aeonik text-[48px] font-normal leading-none tracking-normal text-[#00437B]">
            {fmt(qualifiedLeads)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EAF4FF] px-2.5 py-1 font-delight text-[12px] font-normal leading-none tracking-normal text-[#001E39]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0077CC]" />
            Qualified
          </span>
        </div>

        {/* Sky-blue track with deep-blue filled progress */}
        <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#A5D4FF]">
          <div className="h-full rounded-full bg-[#00559E]" style={{ width: `${qualifiedPct}%` }} />
        </div>
      </div>

      {/* Lost Section */}
      <div className="rounded-xl bg-[#F7F7F7] p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="font-delight text-[34px] font-normal leading-none tracking-tight text-[#DCDCDC]">
            {fmt(lostLeads)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FDECEC] px-2.5 py-1 text-[11.5px] font-normal text-[#C81E1E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            Lost
          </span>
        </div>

        {/* 18 Tall Thin Vertical Capsule Bars (2 bright red + 16 white) */}
        <div className="mt-3.5 grid grid-cols-18 gap-1 items-end h-11">
          {Array.from({ length: totalLostBars }).map((_, idx) => (
            <span
              key={idx}
              className={`h-full w-full rounded-full ${idx < activeLostBars ? "bg-[#FF0000]" : "bg-white"
                }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
