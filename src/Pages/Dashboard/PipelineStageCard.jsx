"use client";

import React from "react";

const PIPELINE_STAGES = [
  { label: "New", color: "bg-[#011B36]" },
  { label: "Assigned", color: "bg-[#007CFF]" },
  { label: "Contracted", color: "bg-[#439EFF]" },
  { label: "Qualified", color: "bg-[#94C8FF]" },
  { label: "Meeting", color: "bg-[#DCEBFF]" },
  { label: "Proposal Sent", color: "bg-[#F0F6FE]" },
];

const PIPELINE_BARS = [
  {
    count: "01",
    height: "h-[60px]",
    colHeight: "h-[96px]",
    color: "bg-[#F0F6FE]",
    badge: "bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
  },
  {
    count: "01",
    height: "h-[76px]",
    colHeight: "h-[114px]",
    color: "bg-[#DCEBFF]",
    badge: "bg-[#E8F2FF] text-[#1E293B]",
  },
  {
    count: "02",
    height: "h-[94px]",
    colHeight: "h-[136px]",
    color: "bg-[#94C8FF]",
    badge: "bg-[#DCEBFF] text-[#1E293B]",
  },
  {
    count: "02",
    height: "h-[112px]",
    colHeight: "h-[160px]",
    color: "bg-[#439EFF]",
    badge: "bg-[#439EFF] text-white",
  },
  {
    count: "03",
    height: "h-[132px]",
    colHeight: "h-[188px]",
    color: "bg-[#007CFF]",
    badge: "bg-[#007CFF] text-white",
  },
  {
    count: "04",
    height: "h-[172px]",
    colHeight: "h-[234px]",
    color: "bg-[#011B36]",
    badge: "bg-[#011B36] text-white",
  },
];

export default function PipelineStageCard() {
  return (
    <div className="crm-card relative overflow-hidden p-4 sm:p-5 flex flex-col justify-between h-full min-h-[364px]">
      {/* Subtle top-right horizontal dashed reference lines */}
      <div className="pointer-events-none absolute right-5 top-8 left-[45%] border-t border-dashed border-[#E2E8F0]/70" />
      <div className="pointer-events-none absolute right-5 top-11 left-[45%] border-t border-dashed border-[#E2E8F0]/70" />

      {/* Top-left Title + Vertical Legend */}
      <div className="relative z-10 w-fit">
        <p className="mb-2.5 font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Pipeline By Stage
        </p>

        <div className="space-y-1.5">
          {PIPELINE_STAGES.map((stage) => (
            <div key={stage.label} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-[3px] shrink-0 ${stage.color}`} />
              <span className="font-delight text-[12px] font-light text-[#475569]">
                {stage.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Full-width Stepped Ascending Bars */}
      <div className="relative mt-[-78px] sm:mt-[-96px] grid grid-cols-6 gap-0 items-end pt-4">
        {PIPELINE_BARS.map((bar, index) => (
          <div
            key={index}
            className={`relative flex flex-col items-center justify-end ${bar.colHeight} border-l border-dashed border-[#E2E8F0]/80 ${index === PIPELINE_BARS.length - 1 ? "border-r border-dashed border-[#E2E8F0]/80" : ""
              }`}
          >
            <span
              className={`mb-2 rounded-md px-2.5 py-0.5 text-[10.5px] font-semibold leading-tight ${bar.badge}`}
            >
              {bar.count}
            </span>
            <div
              className={`w-full rounded-t-[6px] ${bar.height} ${bar.color} transition-all duration-200`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
