"use client";

import React from "react";
import DataTable from "@/Components/common/DataTable";

const TEAM_ROWS = [
  {
    name: "Sneha Reddy",
    initials: "SR",
    avatarBg: "from-[#334155] to-[#0F172A]",
    assigned: "05",
    qualified: "04",
    won: "01",
    lost: "0",
    wonValue: "₹85,000",
  },
  {
    name: "Vikram Singh",
    initials: "VS",
    avatarBg: "from-[#475569] to-[#1E293B]",
    assigned: "06",
    qualified: "03",
    won: "05",
    lost: "01",
    wonValue: "₹1,60,000",
  },
  {
    name: "Karthik Iyer",
    initials: "KI",
    avatarBg: "from-[#64748B] to-[#334155]",
    assigned: "06",
    qualified: "04",
    won: "05",
    lost: "01",
    wonValue: "₹1,35,000",
  },
  {
    name: "Ananya Sharma",
    initials: "AS",
    avatarBg: "from-[#1E293B] to-[#020617]",
    assigned: "05",
    qualified: "04",
    won: "01",
    lost: "0",
    wonValue: "₹1,10,000",
  },
];

const TEAM_COLUMNS = [
  {
    key: "employee",
    header: "Employee",
    headerClassName: "py-2.5 px-2 font-medium",
    cellClassName: "py-3 pr-4",
    render: (row) => (
      <div className="flex items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${row.avatarBg} text-[11px] font-bold text-white shadow-2xs`}
        >
          {row.initials}
        </span>
        <span className="font-delight text-[14px] font-medium text-[#1E293B]">{row.name}</span>
      </div>
    ),
  },
  {
    key: "assigned",
    header: "Assigned",
    headerClassName: "py-2.5 px-2 text-center font-medium",
    cellClassName: "py-3 px-4 text-center font-delight text-[14px] font-medium text-[#475569]",
  },
  {
    key: "qualified",
    header: "Qualified+",
    headerClassName: "py-2.5 px-2 text-center font-medium",
    cellClassName: "py-3 px-4 text-center font-delight text-[14px] font-medium text-[#475569]",
  },
  {
    key: "won",
    header: "Won",
    headerClassName: "py-2.5 px-2 text-center font-medium",
    cellClassName: "py-3 px-4 text-center",
    render: (row) => (
      <span className="inline-flex min-w-[28px] items-center justify-center rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[11.5px] font-bold text-[#059669]">
        {row.won}
      </span>
    ),
  },
  {
    key: "lost",
    header: "Lost",
    headerClassName: "py-2.5 px-2 text-center font-medium",
    cellClassName: "py-3 px-4 text-center",
    render: (row) => (
      <span
        className={`inline-flex min-w-[28px] items-center justify-center rounded-md px-2 py-0.5 text-[11.5px] font-bold ${
          Number(row.lost) === 0
            ? "bg-[#F1F5F9] text-[#64748B]"
            : "bg-[#FEE2E2] text-[#DC2626]"
        }`}
      >
        {row.lost}
      </span>
    ),
  },
  {
    key: "wonPercent",
    header: "Won %",
    headerClassName: "py-2.5 px-2 text-right font-medium",
    cellClassName: "py-3 pl-4 text-right font-delight text-[14px] font-semibold text-[#1E293B]",
    render: (row) => <span>{row.wonPercent}%</span>,
  },
];

export default function TeamPerformanceCard({ rows = [] }) {
  return (
    <div className="crm-card p-4 sm:p-5 flex flex-col max-h-[450px]">
      <p className="text-[12.5px] font-medium text-[#94A3B8] mb-3 shrink-0">
        Team Performance
      </p>

      <DataTable
        columns={TEAM_COLUMNS}
        data={rows}
        rowKey="id"
        emptyMessage="No team performance data yet."
        minWidthClass="min-w-[640px]"
        className="flex-1 min-h-0 flex flex-col"
        scrollContainerClassName="flex-1 min-h-0 overflow-y-auto"
        headerRowClassName="sticky top-0 z-10 bg-[#F3F9FF] border-b border-[#F1F5F9] font-delight text-[14px] font-medium text-[#64748B]"
        rowClassName="h-[76px] hover:bg-[#F8FAFC]/80 transition-colors"
      />
    </div>
  );
}
