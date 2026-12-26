"use client";

import React, { useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Tabs from "@/Components/common/Tabs";

const REPORT_TABS = [
  { value: "leads", label: "Lead Reports" },
  { value: "sales", label: "Sales Reports" },
  { value: "employee", label: "Employee Performance" },
  { value: "marketing", label: "Marketing Reports" },
];

const STATUS_BARS = [
  { label: "Assigned", count: "02", width: "44%" },
  { label: "Contacted", count: "03", width: "62%" },
  { label: "Qualified", count: "03", width: "62%" },
  { label: "Meeting / Demo", count: "02", width: "44%" },
  { label: "Proposal Sent", count: "02", width: "44%" },
  { label: "Negotiation", count: "02", width: "44%" },
];

const BOTTOM_STATUSES = [
  { count: "01", label: "On Hold", dotClass: "bg-white", barClass: "bg-[#CBD5E1]" },
  { count: "04", label: "Closed Won", dotClass: "bg-[#E2E8F0]", barClass: "bg-[#BBD7F6]" },
  { count: "01", label: "Decision Pending", dotClass: "bg-[#007BFF]", barClass: "bg-[#007BFF]" },
  { count: "01", label: "Closed Lost", dotClass: "bg-[#022042]", barClass: "bg-[#022042]" },
];

const SOURCE_BARS = [
  { label: "Website Enquiry", count: "04", height: 152, bgHeight: 112 },
  { label: "Facebook Enquiry", count: "03", height: 118, bgHeight: 84 },
  { label: "Google Ads", count: "03", height: 108, bgHeight: 74 },
  { label: "Referral", count: "03", height: 108, bgHeight: 92 },
  { label: "Walk-in", count: "02", height: 82, bgHeight: 54 },
  { label: "Whatsapp", count: "01", height: 54, bgHeight: 68 },
  { label: "Phone Enquiry", count: "03", height: 108, bgHeight: 74 },
  { label: "Landing Page", count: "04", height: 164, bgHeight: 88 },
];

const DOT_MATRIX_ROWS = [11, 8, 6, 4, 3, 2];

function exportReportCsv() {
  const rows = [
    ["Section", "Item", "Count"],
    ["Status Wise Leads", "New", "04"],
    ...STATUS_BARS.map((s) => ["Status Wise Leads", s.label, s.count]),
    ...BOTTOM_STATUSES.map((s) => ["Status Wise Leads", s.label, s.count]),
    ["Temperature Wise Leads", "Warm", "13"],
    ["Temperature Wise Leads", "Hot", "07"],
    ["Temperature Wise Leads", "Cold", "06"],
    ...SOURCE_BARS.map((s) => ["Source Wise Leads", s.label, s.count]),
    ["Lost Reason Analysis", "Product Not Suitable", "01"],
    ["Lost Reason Analysis", "Timeline Issue", "03"],
  ];

  const csvContent = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "reports-analytics.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function StatusWiseLeadsCard() {
  return (
    <section
      style={{
        background:
          "linear-gradient(145deg, #011326 0%, #012852 52%, #0258B8 100%)",
      }}
      className="flex h-full flex-col justify-between rounded-[16px] p-5 sm:p-6 text-white shadow-[0px_4px_35px_0px_#D2D2D240]"
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[34px] font-normal leading-none tracking-tight text-white">
            04
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#C7F9DF] px-2.5 py-1 text-[11px] font-medium text-[#065F46]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
            New
          </span>
        </div>

        <h2 className="text-[14px] font-normal text-white/55">
          Status Wise Leads
        </h2>
      </div>

      {/* Horizontal Progress Bars */}
      <div className="my-5 space-y-3">
        {STATUS_BARS.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[108px_1fr] sm:grid-cols-[124px_1fr] items-center gap-3"
          >
            <span className="truncate text-[12px] font-light text-white/85">
              {item.label}
            </span>

            <div className="relative h-6 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                style={{
                  width: item.width,
                  background:
                    "linear-gradient(90deg, #007CFF 0%, #004799 100%)",
                }}
                className="relative flex h-full items-center justify-end rounded-full pr-0.5 transition-all duration-300"
              >
                <div className="diagonal-stripes-dark pointer-events-none absolute inset-0 rounded-full opacity-80" />
                <span className="relative z-10 flex h-5 min-w-[32px] items-center justify-center rounded-full bg-[#030B17] px-2 text-[10.5px] font-medium text-white shadow-sm">
                  {item.count}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Summary Box */}
      <div className="rounded-xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-[2px]">
        {/* Segmented Top Bar */}
        <div className="mb-4 grid grid-cols-4 gap-1.5">
          {BOTTOM_STATUSES.map((seg) => (
            <div key={seg.label} className={`h-1.5 rounded-full ${seg.barClass}`} />
          ))}
        </div>

        {/* 4 Status Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BOTTOM_STATUSES.map((stat) => (
            <div key={stat.label}>
              <div className="flex items-center gap-1.5">
                <span className="text-[20px] font-normal leading-none text-white">
                  {stat.count}
                </span>
                <span className={`h-1.5 w-1.5 rounded-full ${stat.dotClass}`} />
              </div>
              <p className="mt-1.5 text-[11px] font-light text-white/80">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TemperatureWiseLeadsCard() {
  return (
    <section className="crm-card flex h-full flex-col justify-between overflow-hidden p-5 sm:p-6">
      <h2 className="text-[14px] font-normal text-[#CECECE]">
        Temperature Wise Leads
      </h2>

      <div className="relative mt-3 flex-1 min-h-[300px]">
        {/* Subtle vertical dashed grid lines */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-9">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-full border-r border-dashed border-[#EEF2F6]"
            />
          ))}
        </div>

        {/* Smooth Curve Chart */}
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          className="relative z-10 h-full w-full"
        >
          {/* Warm Curve (Amber) */}
          <path
            d="M 8 298 C 40 90, 95 25, 165 65 C 235 105, 300 225, 392 298"
            fill="none"
            stroke="#E59424"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Hot Curve (Red) */}
          <path
            d="M 8 298 C 70 190, 155 150, 215 162 C 285 176, 340 232, 392 298"
            fill="none"
            stroke="#D92D20"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Cold Curve (Blue) */}
          <path
            d="M 8 298 C 55 215, 100 185, 145 200 C 195 216, 235 255, 275 298"
            fill="none"
            stroke="#2E90FA"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        {/* Floating Pill Badges */}
        {/* Warm 13 */}
        <div className="absolute left-[34%] top-[24%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E59424]" />
          <span className="text-[11px] text-[#475569]">Warm</span>
          <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
            13
          </span>
        </div>

        {/* Hot 07 */}
        <div className="absolute right-[4%] top-[53%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D92D20]" />
          <span className="text-[11px] text-[#475569]">Hot</span>
          <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#DC2626]">
            07
          </span>
        </div>

        {/* Cold 06 */}
        <div className="absolute left-[34%] bottom-[22%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2E90FA]" />
          <span className="text-[11px] text-[#475569]">Cold</span>
          <span className="rounded bg-[#DBEAFE] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8]">
            06
          </span>
        </div>
      </div>
    </section>
  );
}

function SourceWiseLeadsCard() {
  return (
    <section className="crm-card flex h-full flex-col justify-between p-5 sm:p-6">
      <h2 className="mb-4 text-[14px] font-normal text-[#CECECE]">
        Source Wise Leads
      </h2>

      <div className="overflow-x-auto">
        <div className="min-w-[540px] pt-6">
          <div className="grid grid-cols-8 items-end gap-2 sm:gap-3 h-[200px]">
            {SOURCE_BARS.map((bar) => (
              <div
                key={bar.label}
                className="relative flex h-full flex-col items-center justify-end"
              >
                {/* Secondary muted gray bar behind/offset for depth */}
                <div
                  style={{ height: `${bar.bgHeight}px` }}
                  className="pointer-events-none absolute bottom-0 right-0 w-[62%] rounded-t-sm bg-gradient-to-b from-[#E2E8F0]/70 to-transparent"
                />

                {/* Primary Blue Bar */}
                <div className="relative z-10 flex w-[76%] flex-col items-center">
                  <span className="mb-1.5 text-[11px] font-medium text-[#334155]">
                    {bar.count}
                  </span>
                  <div
                    style={{ height: `${bar.height}px` }}
                    className="w-full border-t-[2px] border-[#0284C7] bg-gradient-to-b from-[#BAE6FD]/85 via-[#E0F2FE]/55 to-transparent"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-8 gap-2 sm:gap-3 border-t border-[#F1F5F9] pt-2.5 text-center">
            {SOURCE_BARS.map((bar) => (
              <span
                key={bar.label}
                className="truncate text-[10.5px] font-light text-[#94A3B8]"
                title={bar.label}
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LostReasonAnalysisCard() {
  return (
    <section className="crm-card flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <h2 className="text-[14px] font-normal text-[#CECECE]">
          Lost Reason Analysis
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-[32px] font-normal leading-none text-[#0F172A]">
            01
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-medium text-[#92400E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            Product Not Suitable
          </span>
        </div>
      </div>

      {/* Dark Blue Dot-Matrix Card */}
      <div
        style={{
          background:
            "linear-gradient(145deg, #011326 0%, #012E61 55%, #0263CC 100%)",
        }}
        className="relative mt-5 flex min-h-[168px] flex-col justify-between overflow-hidden rounded-xl p-4 text-white"
      >
        {/* Stepped Dot Matrix */}
        <div className="flex flex-col items-end gap-2">
          {DOT_MATRIX_ROWS.map((dotCount, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-2">
              {Array.from({ length: dotCount }).map((_, colIdx) => (
                <span
                  key={colIdx}
                  style={{
                    opacity: Math.max(0.22, 0.95 - rowIdx * 0.14),
                  }}
                  className="h-2.5 w-2.5 rounded-full bg-white"
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-2">
          <div className="text-[32px] font-normal leading-none text-white">
            03
          </div>
          <p className="mt-1.5 text-[11px] font-light text-white/80">
            Timeline Issue
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState("leads");
  const [search, setSearch] = useState("");

  return (
    <DashboardShell
      activeNav="admin"
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="grid grid-cols-1 gap-4 font-delight">
        {/* Header Card */}
        <PageHeader
          title="Reports & Analytics"
          subtitle="Figures follow your data visibility."
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={exportReportCsv}
              className="bg-[#00213E] text-white hover:bg-[#00162B]"
              icon={
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00C853] text-white">
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </span>
              }
            >
              Export CSV
            </Button>
          }
        />

        {/* Dark Blue Horizontal Tab Bar */}
        <Tabs
          variant="dark"
          className="w-full"
          value={activeTab}
          onChange={setActiveTab}
          options={REPORT_TABS}
        />

        {/* Top Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7">
            <StatusWiseLeadsCard />
          </div>
          <div className="lg:col-span-5">
            <TemperatureWiseLeadsCard />
          </div>
        </div>

        {/* Bottom Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8">
            <SourceWiseLeadsCard />
          </div>
          <div className="lg:col-span-4">
            <LostReasonAnalysisCard />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
