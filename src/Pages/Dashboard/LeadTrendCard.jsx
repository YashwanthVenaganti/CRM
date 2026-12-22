"use client";

import React from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function LeadTrendCard() {
  return (
    <div className="crm-card p-4 flex flex-col justify-between h-full min-h-[266px]">
      <div className="flex items-center justify-between mb-2">
        <p className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Lead Generation Trend
        </p>
      </div>

      <div className="relative h-[182px] w-full">
        {/* Callout Pills */}
        <div className="absolute left-[4%] top-[44%] z-10 inline-flex items-center gap-1.5 rounded-md border border-[#CBE5FF] bg-white px-2.5 py-1 font-delight text-[12px] font-normal leading-none tracking-normal shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
          <span className="text-[#0F172A]">Jan</span>
          <span className="h-2.5 w-[1px] bg-[#E2E8F0]" />
          <span className="text-[#B8C0CC]">07</span>
        </div>

        <div className="absolute left-[37%] top-[4%] z-10 inline-flex items-center gap-1.5 rounded-md border border-[#CBE5FF] bg-white px-2.5 py-1 font-delight text-[12px] font-normal leading-none tracking-normal shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
          <span className="text-[#0F172A]">Jun</span>
          <span className="h-2.5 w-[1px] bg-[#E2E8F0]" />
          <span className="text-[#B8C0CC]">17</span>
        </div>

        <div className="absolute right-[13%] top-[-4%] z-10 inline-flex items-center gap-1.5 rounded-md border border-[#CBE5FF] bg-white px-2.5 py-1 font-delight text-[12px] font-normal leading-none tracking-normal shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
          <span className="text-[#0F172A]">Dec</span>
          <span className="h-2.5 w-[1px] bg-[#E2E8F0]" />
          <span className="text-[#B8C0CC]">20</span>
        </div>

        <svg viewBox="0 0 600 170" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="trendLightBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BFE0FF" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#EDF6FF" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="trendDarkNavy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#002247" />
              <stop offset="100%" stopColor="#004C94" />
            </linearGradient>
          </defs>

          {/* Horizontal dashed grid lines */}
          <line x1="12" y1="28" x2="540" y2="28" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="74" x2="540" y2="74" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="120" x2="540" y2="120" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="164" x2="540" y2="164" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />

          {/* Soft Sky-Blue Mountain Area */}
          <path
            d="M 8 158 L 58 114 L 118 128 L 160 88 L 196 88 L 216 70 L 264 46 L 302 78 L 352 60 L 404 96 L 442 58 L 516 44 L 548 16 L 594 118 L 594 158 Z"
            fill="url(#trendLightBlue)"
          />

          {/* Front Deep Navy Mountain Area */}
          <path
            d="M 14 158 L 66 124 L 108 146 L 148 132 L 234 80 L 290 114 L 352 92 L 394 132 L 460 112 L 548 64 L 590 114 L 600 158 Z"
            fill="url(#trendDarkNavy)"
          />

          {/* Top Floating Line + 6 Blue Dots */}
          <polyline
            points="54,108 156,84 264,38 364,54 442,54 548,12"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.2"
          />

          {[
            [54, 108],
            [156, 84],
            [264, 38],
            [364, 54],
            [442, 54],
            [548, 12],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="3.2"
              fill="#0275D8"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-12 text-center text-[10px] font-medium text-[#94A3B8] pt-1">
        {MONTHS.map((m) => (
          <span
            key={m}
            className="font-delight text-[10px] font-normal leading-none tracking-normal text-[#C0C0C0]"
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
