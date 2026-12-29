"use client";

import React from "react";

const ACTIVITIES = [
  {
    id: "act-1",
    title: "Stage changed to Meeting / Demo",
    subtitle: "Ananya Sharma · 17 Dec at 03:00 PM · LD1043",
    time: "3:00 PM",
    date: "17 Dec",
    accent: "bg-[#3B82F6]",
  },
  {
    id: "act-2",
    title: "Lead received from Website Enquiry",
    subtitle: "Divya Menon · 18 Dec at 09:00 AM · LD1001",
    time: "9:00 AM",
    date: "18 Dec",
    accent: "bg-[#10B981]",
  },
  {
    id: "act-3",
    title: "Assigned to Ananya Sharma",
    subtitle: "Rohan Kapoor · 17 Dec at 02:00 PM · LD1045",
    time: "2:00 PM",
    date: "17 Dec",
    accent: "bg-[#3B82F6]",
  },
  {
    id: "act-4",
    title: "Lead received from Landing Page",
    subtitle: "Priya Nair · 16 Dec at 02:00 PM · LD1002",
    time: "2:00 PM",
    date: "16 Dec",
    accent: "bg-[#22C55E]",
  },
  {
    id: "act-5",
    title: "Follow-up call scheduled",
    subtitle: "Vikram Singh · 15 Dec at 04:30 PM · LD1041",
    time: "4:30 PM",
    date: "15 Dec",
    accent: "bg-[#3B82F6]",
  },
  {
    id: "act-6",
    title: "Stage changed to Proposal Sent",
    subtitle: "Karthik Iyer · 14 Dec at 11:00 AM · LD1039",
    time: "11:00 AM",
    date: "14 Dec",
    accent: "bg-[#94A3B8]",
    faded: true,
  },
];

export default function RecentActivitiesCard({ activities = [] }) {
  const items = activities.slice(0, 6).map((a, idx) => {
    const dt = a.occurredAt || a.createdAt ? new Date(a.occurredAt || a.createdAt) : null;
    return {
      id: a.id || `act-${idx}`,
      title: a.title || a.activityType || "Activity",
      subtitle: a.description || "",
      time: dt ? dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "",
      date: dt ? dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "",
      accent: idx % 2 === 0 ? "bg-[#3B82F6]" : "bg-[#10B981]",
      faded: false,
    };
  });

  return (
    <div className="crm-card p-4 sm:p-5 flex flex-col h-full min-h-[364px]">
      <p className="mb-3 font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
        Recent Activities
      </p>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-center text-[13px] text-[#94A3B8] py-12">
            No recent activities yet.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`group grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl px-3 py-2 transition-all duration-200 cursor-pointer ${
                item.faded
                  ? "bg-[#F8FAFC]/60 text-[#94A3B8] opacity-55 border border-transparent"
                  : "bg-[#F8FAFC] border border-[#F1F5F9] text-[#0F172A]"
              } hover:bg-gradient-to-r hover:from-[#021B3A] hover:via-[#053A75] hover:to-[#0B63B8] hover:text-white hover:border-transparent hover:shadow-md hover:opacity-100`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-7 w-[3px] shrink-0 rounded-full transition-colors ${item.accent} group-hover:bg-[#10B981]`}
                />
                <div className="min-w-0">
                  <p className="truncate font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A] transition-colors group-hover:text-white">
                    {item.title}
                  </p>
                  <p className="truncate font-delight text-[10px] font-light leading-none mt-1 tracking-normal text-[#B1B1B1] transition-colors group-hover:text-white/75">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-md bg-[#0B63B8] px-2 py-0.5 text-[10px] font-semibold text-white transition-colors group-hover:bg-white group-hover:text-[#021B3A]">
                  {item.time}
                </span>
                <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569] transition-colors group-hover:border-white/15 group-hover:bg-[#021B3A]/70 group-hover:text-white">
                  {item.date}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
