"use client";

import React from "react";

export default function ConversionRateCard({
  conversionRate = 0,
  convertedLeads = 0,
}) {
  const displayRate = `${Number(conversionRate || 0)}%`;
  const displayConverted = String(Number(convertedLeads || 0)).padStart(2, "0");
  return (
    <div className="crm-card relative flex flex-col justify-between p-4 h-full min-h-[285px]">
      {/* Top-right circular dark navy refresh button */}
      <button
        type="button"
        aria-label="Refresh conversion rate"
        className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#011C38] text-white hover:bg-[#052954] transition-colors cursor-pointer"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      </button>

      <div className="mt-8">
        <p className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Conversion Rate
        </p>
        <p className="mt-4 font-aeonik text-[64px] font-normal leading-none tracking-normal text-[#00437B]">
          {displayRate}
        </p>
      </div>

      {/* Bottom Converted Card + Two Hatched Vertical Capsule Bars */}
      <div className="mt-3 grid grid-cols-[1.35fr_0.85fr] gap-3 items-end">
        <div className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#011C38] via-[#043A73] to-[#005EB8] p-3.5 text-white min-h-[104px]">
          <span className="font-delight text-[13px] font-normal text-white/95">
            Converted
          </span>
          <span className="font-delight text-[34px] font-normal leading-none tracking-tight">
            {displayConverted}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-end h-[136px]">
          <div className="h-[82px] w-full rounded-full diagonal-stripes-blue" />
          <div className="h-full w-full rounded-full diagonal-stripes-blue" />
        </div>
      </div>
    </div>
  );
}
