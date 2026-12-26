"use client";

import React from "react";

const EQUALIZER_COLUMNS = [
  { blocks: 5, color: "#012A4A" },
  { blocks: 1, color: "#A7F3D0" },
  { blocks: 3, color: "#012A4A" },
  { blocks: 2, color: "#7DD3FC" },
  { blocks: 1, color: "#A7F3D0" },
  { blocks: 2, color: "#012A4A" },
  { blocks: 5, color: "#012A4A" },
  { blocks: 6, color: "#A7F3D0" },
  { blocks: 4, color: "#012A4A" },
  { blocks: 5, color: "#7DD3FC" },
  { blocks: 4, color: "#012A4A" },
  { blocks: 1, color: "#6EE7B7" },
  { blocks: 2, color: "#012A4A" },
  { blocks: 1, color: "#A7F3D0" },
  { blocks: 5, color: "#012A4A" },
  { blocks: 6, color: "#A7F3D0" },
  { blocks: 4, color: "#012A4A" },
];

export default function DealsMetricCards({
  openVal = 0,
  openCount = 0,
  weightedVal = 0,
  wonVal = 0,
}) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Open Pipeline Value (Dark Blue Gradient Card) */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#011B38] via-[#043D7E] to-[#0858B2] p-5 text-white shadow-[0px_4px_35px_0px_#D2D2D240] min-h-[168px] flex flex-col justify-between">
        {/* Decorative Grid + Exponential Curve SVG */}
        <svg
          viewBox="0 0 180 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 h-[125px] w-[52%] opacity-90"
        >
          <defs>
            <radialGradient id="dealNodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="45%" stopColor="#60A5FA" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="dealCurveGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Subtle vertical dashed grid lines */}
          {[32, 62, 92, 122, 152].map((x) => (
            <line
              key={x}
              x1={x}
              y1="20"
              x2={x}
              y2="132"
              stroke="#93C5FD"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
            />
          ))}
          {[48, 82, 114].map((y) => (
            <line
              key={y}
              x1="18"
              y1={y}
              x2="165"
              y2={y}
              stroke="#93C5FD"
              strokeOpacity="0.12"
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
            />
          ))}

          {/* Smooth upward curve */}
          <path
            d="M 18 118 Q 108 118, 152 52"
            fill="none"
            stroke="url(#dealCurveGrad)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Glowing endpoint */}
          <circle cx="152" cy="52" r="10" fill="url(#dealNodeGlow)" />
          <circle cx="152" cy="52" r="3.5" fill="#FFFFFF" />
        </svg>

        <div className="relative z-10 flex items-center gap-2.5 text-white/90">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#001F3B] text-white">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6" cy="6" r="2.5" />
              <circle cx="18" cy="8" r="2.5" />
              <circle cx="10" cy="18" r="2.5" />
              <path d="M8.2 7.2 15.5 8" />
              <path d="M7.2 8.2 9.2 15.6" />
            </svg>
          </span>
          <span className="text-[13px] font-normal">Open Pipeline Value</span>
        </div>

        <div className="relative z-10 mt-6">
          <p className="text-[32px] font-normal leading-none tracking-tight">
            ₹{openVal.toLocaleString("en-IN")}
          </p>
          <p className="mt-2 text-[12px] font-normal text-white/75">
            {openCount} open {openCount === 1 ? "deal" : "deals"}
          </p>
        </div>
      </div>

      {/* 2. Weighted Expected Revenue (White Card with Pixel Equalizer Bars) */}
      <div className="crm-card relative overflow-hidden p-5 min-h-[168px] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3F3F3] text-[#0F172A]">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </span>
            <span className="text-[13px] font-normal text-[#CBCBCB]">
              Weighted Expected Revenue
            </span>
          </div>
          <p className="mt-3 text-[32px] font-normal leading-none tracking-tight text-[#0F172A]">
            ₹{weightedVal.toLocaleString("en-IN")}
          </p>
        </div>

        {/* Pixelated Block Bar Chart */}
        <div
          aria-hidden="true"
          className="mt-4 flex items-end justify-between gap-1 h-[54px] pt-1"
        >
          {EQUALIZER_COLUMNS.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col-reverse gap-[3px] flex-1 items-center">
              {Array.from({ length: col.blocks }).map((_, blockIdx) => (
                <span
                  key={blockIdx}
                  className="block h-[6px] w-full max-w-[11px] rounded-[1.5px]"
                  style={{ backgroundColor: col.color }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Won Value (White Card with Gradient Bars & Dashed Trend Lines) */}
      <div className="crm-card relative overflow-hidden p-5 min-h-[168px] flex flex-col justify-between">
        {/* Background Columns & Dashed Trend Lines */}
        <svg
          viewBox="0 0 320 130"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[112px] w-full"
        >
          <defs>
            <linearGradient id="wonColBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="wonColGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BBF7D0" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#ECFDF5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Soft vertical gradient bars */}
          <rect x="44" y="64" width="18" height="66" rx="2" fill="url(#wonColBlue)" />
          <rect x="74" y="84" width="18" height="46" rx="2" fill="url(#wonColGreen)" />
          <rect x="198" y="22" width="18" height="108" rx="2" fill="url(#wonColBlue)" />
          <rect x="228" y="42" width="18" height="88" rx="2" fill="url(#wonColGreen)" />
          <rect x="258" y="16" width="18" height="114" rx="2" fill="url(#wonColBlue)" />

          {/* Secondary dashed line */}
          <polyline
            points="0,118 58,92 108,108 172,96 226,112 284,88 320,96"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />

          {/* Primary dashed trend line */}
          <polyline
            points="0,104 68,78 134,104 188,82 246,102 320,66"
            fill="none"
            stroke="#0F3A60"
            strokeOpacity="0.7"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
        </svg>

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3F3F3] text-[#0F172A]">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </span>
            <span className="text-[13px] font-normal text-[#CBCBCB]">
              Won Value
            </span>
          </div>
          <p className="mt-3 text-[32px] font-normal leading-none tracking-tight text-[#0F172A]">
            ₹{wonVal.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="relative z-10 h-10" />
      </div>
    </section>
  );
}
