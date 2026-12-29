"use client";

import React from "react";

export default function FollowUpsCard({ todayCount = 0, overdueCount = 0 }) {
  const formattedToday = String(Number(todayCount || 0)).padStart(2, "0");
  const formattedOverdue = String(Number(overdueCount || 0)).padStart(2, "0");
  return (
    <div className="crm-card p-4 flex flex-col justify-between h-full min-h-[266px]">
      <div>
        <p className="font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
          Overview
        </p>
        <h2 className="mt-12 font-delight text-[32px] font-normal leading-none tracking-normal text-[#0F172A]">
          Follow-Ups
        </h2>
      </div>

      <div className="mt-1 grid grid-cols-2 gap-3">
        <div className="flex flex-col">
          <div className="relative h-20 rounded-xl bg-[#007B3E] diagonal-stripes-dark p-3 flex items-end shadow-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-2xs">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#007B3E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
              {formattedToday}
            </span>
          </div>
          <p className="mt-2 font-delight text-[14px] font-normal leading-none tracking-normal text-[#64748B]">
            Today&apos;s Follow-ups
          </p>
        </div>

        <div className="flex flex-col">
          <div className="relative h-20 rounded-xl bg-[#C7F9DC] diagonal-stripes-light p-3 flex items-end">
            <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#0F172A] shadow-2xs">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              {formattedOverdue}
            </span>
          </div>
          <p className="mt-2 font-delight text-[14px] font-normal leading-none tracking-normal text-[#64748B]">
            Overdue Follow-ups
          </p>
        </div>
      </div>
    </div>
  );
}
