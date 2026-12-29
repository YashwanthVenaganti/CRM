"use client";

import React, { useMemo, useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function LeadTrendCard({ monthlyTrend }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const counts = useMemo(() => {
    if (Array.isArray(monthlyTrend) && monthlyTrend.length === 12) {
      return monthlyTrend.map((v) => Math.max(0, Number(v) || 0));
    }
    return Array(12).fill(0);
  }, [monthlyTrend]);

  const chart = useMemo(() => {
    const baselineY = 158;
    const minY = 26;
    const maxCount = Math.max(1, ...counts);

    // 12 evenly spaced X positions centered over the 12-column month grid
    const xs = MONTHS.map((_, i) => Math.round(((i + 0.5) / 12) * 600));
    const ys = counts.map((c) => {
      const ratio = c / maxCount;
      return Math.round(baselineY - ratio * (baselineY - minY));
    });

    const frontYs = ys.map((y) => Math.round(baselineY - (baselineY - y) * 0.62));

    const areaPoints = [
      `8,${baselineY}`,
      ...xs.map((x, i) => `${x},${ys[i]}`),
      `592,${baselineY}`,
    ].join(" ");

    const frontAreaPoints = [
      `14,${baselineY}`,
      ...xs.map((x, i) => `${x},${frontYs[i]}`),
      `588,${baselineY}`,
    ].join(" ");

    const linePoints = xs.map((x, i) => `${x},${ys[i]}`).join(" ");

    // Pick 3 highlight indices: Jan (0), peak month, and Dec (11) (avoid duplicates)
    let peakIdx = 0;
    counts.forEach((c, i) => {
      if (c > counts[peakIdx]) peakIdx = i;
    });
    const middleIdx = peakIdx !== 0 && peakIdx !== 11 ? peakIdx : 5;
    const callouts = [0, middleIdx, 11].map((idx) => ({
      idx,
      month: MONTHS[idx],
      count: String(counts[idx]).padStart(2, "0"),
      leftPct: (xs[idx] / 600) * 100,
      topPx: Math.max(2, ys[idx] - 28),
    }));

    return { xs, ys, areaPoints, frontAreaPoints, linePoints, callouts };
  }, [counts]);

  const currentYear = new Date().getFullYear();

  return (
    <div className="crm-card p-4 flex flex-col justify-between h-full min-h-[266px]">
      <div className="flex items-center justify-between mb-2 min-h-[24px]">
        <p className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Lead Generation Trend ({currentYear})
        </p>
        <span
          className={`rounded-md border border-[#CBE5FF] bg-white px-2.5 py-1 font-delight text-[12px] text-[#0F172A] shadow-2xs transition-opacity duration-150 ${
            hoveredIdx !== null ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          {hoveredIdx !== null ? `${MONTHS[hoveredIdx]}: ${counts[hoveredIdx]} leads` : ""}
        </span>
      </div>

      <div className="relative h-[182px] w-full">
        {/* Dynamic Callout Pills */}
        {chart.callouts.map((c) => (
          <div
            key={c.idx}
            style={{ left: `${c.leftPct}%`, top: `${c.topPx}px` }}
            className="pointer-events-none absolute -translate-x-1/2 z-10 inline-flex items-center gap-1.5 rounded-md border border-[#CBE5FF] bg-white px-2.5 py-1 font-delight text-[12px] font-normal leading-none tracking-normal shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
          >
            <span className="text-[#0F172A]">{c.month}</span>
            <span className="h-2.5 w-[1px] bg-[#E2E8F0]" />
            <span className="text-[#B8C0CC]">{c.count}</span>
          </div>
        ))}

        <svg
          viewBox="0 0 600 170"
          preserveAspectRatio="none"
          className="h-full w-full"
          onMouseLeave={() => setHoveredIdx(null)}
        >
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
          <line x1="12" y1="28" x2="588" y2="28" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="74" x2="588" y2="74" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="120" x2="588" y2="120" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="12" y1="164" x2="588" y2="164" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="4 4" />

          {/* Soft Sky-Blue Area */}
          <polygon points={chart.areaPoints} fill="url(#trendLightBlue)" />

          {/* Front Deep Navy Area */}
          <polygon points={chart.frontAreaPoints} fill="url(#trendDarkNavy)" />

          {/* Trend Line */}
          <polyline
            points={chart.linePoints}
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.5"
          />

          {/* Active Month Vertical Guide */}
          {hoveredIdx !== null && (
            <line
              x1={chart.xs[hoveredIdx]}
              y1={chart.ys[hoveredIdx]}
              x2={chart.xs[hoveredIdx]}
              y2="164"
              stroke="#0275D8"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
              strokeWidth="1.2"
              className="pointer-events-none"
            />
          )}

          {/* 12 Month Points */}
          {chart.xs.map((cx, i) => (
            <circle
              key={MONTHS[i]}
              cx={cx}
              cy={chart.ys[i]}
              r="3.4"
              fill={hoveredIdx === i ? "#002247" : "#0275D8"}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              className="pointer-events-none"
            />
          ))}

          {/* Full-column transparent hit targets to prevent hover flicker */}
          {MONTHS.map((m, i) => (
            <rect
              key={`hit-${m}`}
              x={i * 50}
              y={0}
              width={50}
              height={170}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
            />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-12 text-center pt-1">
        {MONTHS.map((m, i) => (
          <div
            key={m}
            className="flex flex-col items-center gap-0.5 cursor-pointer"
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <span
              className={`font-delight text-[10px] leading-none tracking-normal ${
                hoveredIdx === i ? "text-[#0F172A] font-medium" : "text-[#C0C0C0] font-normal"
              }`}
            >
              {m}
            </span>
            <span
              className={`font-delight text-[9.5px] leading-none ${
                hoveredIdx === i ? "text-[#0275D8] font-medium" : "text-[#94A3B8]"
              }`}
            >
              {counts[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
