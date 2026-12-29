"use client";

import React from "react";

const PALETTE = [
  { color: "bg-[#011B36]", badge: "bg-[#011B36] text-white" },
  { color: "bg-[#007CFF]", badge: "bg-[#007CFF] text-white" },
  { color: "bg-[#439EFF]", badge: "bg-[#439EFF] text-white" },
  { color: "bg-[#94C8FF]", badge: "bg-[#DCEBFF] text-[#1E293B]" },
  { color: "bg-[#DCEBFF]", badge: "bg-[#E8F2FF] text-[#1E293B]" },
  { color: "bg-[#F0F6FE]", badge: "bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]/80" },
];

export default function PipelineStageCard({ stages = [] }) {
  const displayStages = Array.isArray(stages) ? stages : [];
  const maxCount = Math.max(
    1,
    ...displayStages.map((s) =>
      Array.isArray(s.leads) ? s.leads.length : Number(s.count ?? s.leadCount ?? 0)
    )
  );

  return (
    <div className="crm-card relative overflow-hidden p-4 sm:p-5 flex flex-col justify-between h-full min-h-[364px]">
      {/* Subtle top-right horizontal dashed reference lines */}
      <div className="pointer-events-none absolute right-5 top-8 left-[45%] border-t border-dashed border-[#E2E8F0]/70" />
      <div className="pointer-events-none absolute right-5 top-11 left-[45%] border-t border-dashed border-[#E2E8F0]/70" />

      {/* Top-left Title + Legend */}
      <div className="relative z-10 w-full">
        <p className="mb-2.5 font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Pipeline By Stage
        </p>

        {displayStages.length === 0 ? (
          <p className="text-[12.5px] text-[#94A3B8]">No pipeline stages yet.</p>
        ) : (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {displayStages.map((stage, idx) => (
              <div key={stage.id || stage.name || idx} className="flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded-[3px] shrink-0 ${PALETTE[idx % PALETTE.length].color}`}
                />
                <span className="font-delight text-[11.5px] font-light text-[#475569]">
                  {stage.name || stage.stageName}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Horizontally Scrollable Bars (scrollbar hidden) */}
      {displayStages.length > 0 && (
        <div className="relative mt-4 w-full overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="inline-flex min-w-full items-end pt-2">
            {displayStages.map((stage, index) => {
              const count = Array.isArray(stage.leads)
                ? stage.leads.length
                : Number(stage.count ?? stage.leadCount ?? 0);
              const heightPx =
                count === 0 ? 16 : Math.max(28, Math.round((count / maxCount) * 165));
              const style = PALETTE[index % PALETTE.length];
              const stageName = stage.name || stage.stageName || "";
              return (
                <div
                  key={stage.id || index}
                  title={`${stageName}: ${count}`}
                  className={`relative flex w-[76px] shrink-0 flex-col items-center justify-end h-[210px] border-l border-dashed border-[#E2E8F0]/80 ${
                    index === displayStages.length - 1
                      ? "border-r border-dashed border-[#E2E8F0]/80"
                      : ""
                  }`}
                >
                  <span
                    className={`mb-1.5 rounded-md px-2 py-0.5 text-[10.5px] font-semibold leading-tight ${style.badge}`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                  <div
                    style={{ height: `${heightPx}px` }}
                    className={`w-full rounded-t-[6px] ${style.color} transition-all duration-200`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
