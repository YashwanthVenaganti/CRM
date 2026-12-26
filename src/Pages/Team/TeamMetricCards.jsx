"use client";

import React from "react";

const DOTTED_COLUMNS = [
  { dots: 9, active: false },
  { dots: 12, active: true },
  { dots: 8, active: false },
  { dots: 14, active: true },
  { dots: 10, active: false },
  { dots: 12, active: true },
  { dots: 12, active: true },
  { dots: 17, active: false },
  { dots: 13, active: false },
  { dots: 9, active: false },
  { dots: 16, active: true },
  { dots: 8, active: false },
];

export default function TeamMetricCards({
  totalCount = 0,
  activeCount = 0,
  canReceiveCount = 0,
}) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-[1.28fr_1fr] gap-4">
      
      <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(154.91deg,#01213E_23.77%,#008AFF_83.44%)] p-4 shadow-[0px_4px_35px_0px_#D2D2D240] grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-4 min-h-[215px]">
       
        <div className="flex flex-col justify-end p-2 text-white">
          <p className="text-[64px] font-normal leading-none tracking-tight">
            {String(totalCount).padStart(2, "0")}
          </p>
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-normal text-[#0F172A] shadow-sm">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#475569]"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Employees
            </span>
          </div>
        </div>

        {/* Right Embedded White Card with Active Count + Dotted Bar Chart */}
        <div className="relative flex items-stretch justify-between gap-4 rounded-xl bg-white p-5 overflow-hidden">
          <div className="flex flex-col justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00C853] text-white shadow-sm">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 2 8 4.5-8 4.5-8-4.5Z" />
                <path d="m4 11.5 8 4.5 8-4.5" />
                <path d="m4 16.5 8 4.5 8-4.5" />
              </svg>
            </span>

            <div className="mt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6FAF0] px-2.5 py-0.5 text-[11px] font-medium text-[#059669]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
                Active
              </span>
              <p className="mt-2 text-[64px] font-normal leading-none tracking-tight text-[#0F172A]">
                {String(activeCount).padStart(2, "0")}
              </p>
            </div>
          </div>

          {/* Vertical Dotted Bar Chart */}
          <div
            aria-hidden="true"
            className="flex items-end justify-end gap-2 self-end pb-0.5"
          >
            {DOTTED_COLUMNS.map((col, colIdx) => (
              <div
                key={colIdx}
                className="flex flex-col-reverse items-center gap-[4px]"
              >
                {Array.from({ length: col.dots }).map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`block h-[3.5px] w-[3.5px] rounded-full ${
                      col.active ? "bg-[#0B63B8]" : "bg-[#D1D5DB]"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Right White Card: Can Receive Leads */}
      <div className="crm-card relative overflow-hidden p-5 min-h-[215px] flex flex-col justify-between">
        <div className="relative z-10">
          <p className="text-[13px] font-normal text-[#CBCBCB]">
            Can Receive Leads
          </p>
        </div>

        {/* Floating Dark Gradient Pill Badge */}
        <div className="absolute bottom-[100px] right-6 sm:right-10 z-10">
          <div className="inline-flex items-center gap-3.5 rounded-xl bg-gradient-to-b from-[#012247] to-[#005BB5] px-3.5 py-2 shadow-[0_10px_24px_rgba(0,59,115,0.22)]">
            <span className="pl-1 text-[32px] font-normal leading-none tracking-tight text-white">
              {String(canReceiveCount).padStart(2, "0")}
            </span>
            <span className="inline-flex items-center gap-2 rounded-lg bg-[#C4FFE4] px-3 py-1.5 text-[12px] font-normal text-[#0F172A]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#00C853"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9.5" />
                <path d="M12 6.8 13.4 10.6 17.2 12 13.4 13.4 12 17.2 10.6 13.4 6.8 12 10.6 10.6Z" />
              </svg>
              Active Staff In Sales
            </span>
          </div>
        </div>

        {/* Bottom Area Wave Chart with Offset Green Top Line */}
        <svg
          viewBox="0 0 360 130"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[130px] w-full"
        >
          <defs>
            <linearGradient
              id="teamLeadsAreaGrad"
              x1="46%"
              y1="0%"
              x2="54%"
              y2="100%"
            >
              <stop offset="42.11%" stopColor="#81C5FF" stopOpacity="1" />
              <stop offset="96.12%" stopColor="#E8FFF3" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="teamNodeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Dashed vertical lines matching reference */}
          <line x1="22" y1="68" x2="22" y2="80" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="72" y1="36" x2="72" y2="110" stroke="#A7F3D0" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="132" y1="66" x2="132" y2="78" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="284" y1="54" x2="284" y2="124" stroke="#A7F3D0" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="336" y1="6" x2="336" y2="108" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="3 3" />

          {/* Area Fill */}
          <polygon
            points="0,96 22,82 64,90 104,78 132,78 158,62 206,52 248,68 284,48 336,58 360,52 360,130 0,130"
            fill="url(#teamLeadsAreaGrad)"
          />

          {/* Offset Thin Green Line Above Area */}
          <polyline
            points="0,90 22,76 64,84 104,72 132,72 158,56 206,46 248,62 284,42 336,52 360,46"
            fill="none"
            stroke="#00E26D"
            strokeWidth="0.3"
            vectorEffect="non-scaling-stroke"
          />

          {/* Highlighted green dot on rightmost dashed line */}
          <circle cx="336" cy="40" r="4.2" fill="url(#teamNodeGrad)" />
        </svg>
      </div>
    </section>
  );
}
