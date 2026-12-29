"use client";

import React, { useEffect, useMemo, useState } from "react";
import { axiosGet } from "@/Axios";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Tabs from "@/Components/common/Tabs";
import DataTable from "@/Components/common/DataTable";
import Dropdown from "@/Components/common/Dropdown";

const REPORT_TABS = [
  { value: "leads", label: "Lead Reports" },
  { value: "sales", label: "Sales Reports" },
  { value: "employee", label: "Employee Performance" },
  { value: "marketing", label: "Marketing Reports" },
];

const DOT_MATRIX_ROWS = [11, 8, 6, 4, 3, 2];

const BOTTOM_DOT_STYLES = [
  { dotClass: "bg-white", barClass: "bg-[#CBD5E1]" },
  { dotClass: "bg-[#E2E8F0]", barClass: "bg-[#BBD7F6]" },
  { dotClass: "bg-[#007BFF]", barClass: "bg-[#007BFF]" },
  { dotClass: "bg-[#022042]", barClass: "bg-[#022042]" },
];

const fmtCurrency = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
const fmt2 = (n) => String(Number(n || 0)).padStart(2, "0");

function buildExportSections({
  leadSummary,
  stages,
  tempCounts,
  sourceBars,
  lostReasons,
  dateWiseLeads,
  agingBuckets,
  salesData,
  productSales,
  employeeRows,
  campaignRows,
}) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const leadSection = [
    ["Lead Summary", "Total Leads", leadSummary.totalLeads, ""],
    ["Lead Summary", "Assigned Leads", leadSummary.assignedLeads, ""],
    ["Lead Summary", "Unassigned Leads", leadSummary.unassignedLeads, ""],
    ["Lead Summary", "Avg Lead Age (days)", leadSummary.avgAgeDays, ""],
    ...stages.map((s) => ["Pipeline Stage", s.name, fmt2(s.count), ""]),
    ["Temperature", "Warm", fmt2(tempCounts.warm), ""],
    ["Temperature", "Hot", fmt2(tempCounts.hot), ""],
    ["Temperature", "Cold", fmt2(tempCounts.cold), ""],
    ...sourceBars.map((s) => ["Source-wise Leads", s.label, fmt2(s.count), ""]),
    ...dateWiseLeads.map((d) => ["Date-wise Leads", d.date, fmt2(d.count), ""]),
    ...agingBuckets.map((a) => ["Lead Aging", a.label, fmt2(a.count), ""]),
    ...(lostReasons.length > 0
      ? lostReasons.map((r) => ["Lost Reason Analysis", r.label, fmt2(r.count), ""])
      : [["Lost Reason Analysis", "No lost leads", "00", ""]]),
  ];

  const salesSection = [
    ["Sales Summary", "Total Leads", salesData.totalLeads, `Deals: ${salesData.dealCount}`],
    ["Sales Summary", "Won Deals", salesData.wonDealsCount, `Won Leads: ${salesData.wonLeads}`],
    ["Sales Summary", "Lost Deals", salesData.lostDealsCount, `Lost Leads: ${salesData.lostLeads}`],
    ["Sales Summary", "Conversion Rate (%)", `${salesData.winRate}%`, ""],
    ["Sales Summary", "Total Won Revenue", salesData.wonValue || salesData.wonBudget, ""],
    ["Sales Summary", "Expected Weighted Forecast", salesData.expectedForecast, ""],
    ...months.map((m, i) => ["Monthly Won", m, salesData.monthlyWon[i] || 0, ""]),
    ...productSales.map((p) => [
      "Product-wise Sales",
      p.product,
      p.wonCount,
      `Total: ${p.totalCount} | Value: ${p.totalValue} | Forecast: ${p.forecastValue}`,
    ]),
  ];

  const employeeSection = employeeRows.map((e) => [
    e.name,
    e.assignedCount,
    e.contactedCount,
    e.completedFollowUps,
    e.missedFollowUps,
    e.qualifiedCount,
    e.wonCount,
    e.lostCount,
    `${e.avgResponseHours}h`,
    e.wonDealValue,
    `${e.wonPercent}%`,
  ]);

  const marketingSection = campaignRows.map((c) => [
    c.name,
    c.status,
    c.leadCount,
    c.wonCount,
    `${c.conversionRate}%`,
    c.budget,
    c.actualSpend,
    c.cpl,
    c.cpa,
  ]);

  return { leadSection, salesSection, employeeSection, marketingSection };
}

function exportReportCsv(payload) {
  const { leadSection, salesSection, employeeSection, marketingSection } =
    buildExportSections(payload);

  const rows = [
    ["Report Section", "Item / Executive / Campaign", "Value / Count", "Details"],
    ...leadSection,
    ...salesSection,
    [
      "Employee Performance",
      "Executive",
      "Assigned | Contacted | Done FU | Missed FU | Qualified | Converted | Lost | Avg Resp | Won Value | Won %",
      "",
    ],
    ...employeeSection.map((e) => [
      "Employee Performance",
      e[0],
      `Assigned: ${e[1]} | Converted: ${e[6]} (${e[10]})`,
      `Contacted: ${e[2]} | FU Done: ${e[3]} | FU Missed: ${e[4]} | Qualified: ${e[5]} | Lost: ${e[7]} | Avg Resp: ${e[8]} | Won Value: ${e[9]}`,
    ]),
    ...marketingSection.map((c) => [
      "Marketing Reports",
      c[0],
      `Leads: ${c[2]} | Conv: ${c[4]}`,
      `Status: ${c[1]} | Budget: ${c[5]} | Spend: ${c[6]} | CPL: ${c[7]} | CPA: ${c[8]}`,
    ]),
  ];

  const csvContent = rows
    .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "reports-all.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportReportExcel(payload) {
  const { leadSection, salesSection, employeeSection, marketingSection } =
    buildExportSections(payload);

  const esc = (val) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");

  const buildSheet = (name, headers, rows) => {
    const headerRow = `<Row>${headers
      .map((h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${esc(h)}</Data></Cell>`)
      .join("")}</Row>`;
    const dataRows = rows
      .map(
        (r) =>
          `<Row>${r
            .map((cell) => {
              const isNum = typeof cell === "number" && Number.isFinite(cell);
              return `<Cell><Data ss:Type="${isNum ? "Number" : "String"}">${esc(cell)}</Data></Cell>`;
            })
            .join("")}</Row>`
      )
      .join("");
    return `<Worksheet ss:Name="${esc(name.slice(0, 31))}"><Table>${headerRow}${dataRows}</Table></Worksheet>`;
  };

  const xml =
    `<?xml version="1.0"?>\n` +
    `<?mso-application progid="Excel.Sheet"?>\n` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n` +
    `<Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>\n` +
    buildSheet("Lead Reports", ["Category", "Item", "Count", "Details"], leadSection) +
    buildSheet("Sales Reports", ["Category", "Metric", "Value", "Details"], salesSection) +
    buildSheet(
      "Employee Performance",
      [
        "Executive",
        "Assigned",
        "Contacted",
        "Completed FU",
        "Missed FU",
        "Qualified",
        "Converted",
        "Lost",
        "Avg Response",
        "Won Deal Value",
        "Won %",
      ],
      employeeSection
    ) +
    buildSheet(
      "Marketing Reports",
      ["Campaign", "Status", "Leads", "Converted", "Conv Rate", "Budget", "Expenditure", "CPL", "CPA"],
      marketingSection
    ) +
    `</Workbook>`;

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `crm-reports-${new Date().toISOString().slice(0, 10)}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportSelectedPdf(activeTab, payload) {
  const { leadSection, salesSection, employeeSection, marketingSection } =
    buildExportSections(payload);
  const titleMap = {
    leads: "Lead Reports",
    sales: "Sales Reports",
    employee: "Employee Performance Report",
    marketing: "Marketing Reports",
  };
  const title = titleMap[activeTab] || "CRM Report";

  let headers = [];
  let rows = [];
  if (activeTab === "sales") {
    headers = ["Category", "Metric", "Value", "Details"];
    rows = salesSection;
  } else if (activeTab === "employee") {
    headers = [
      "Executive",
      "Assigned",
      "Contacted",
      "Done FU",
      "Missed FU",
      "Qualified",
      "Converted",
      "Lost",
      "Avg Resp",
      "Won Value",
      "Won %",
    ];
    rows = employeeSection;
  } else if (activeTab === "marketing") {
    headers = ["Campaign", "Status", "Leads", "Converted", "Conv Rate", "Budget", "Expenditure", "CPL", "CPA"];
    rows = marketingSection;
  } else {
    headers = ["Category", "Item", "Count", "Details"];
    rows = leadSection;
  }

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const win = window.open("", "_blank", "width=980,height=720");
  if (!win) return;
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${esc(title)} - WTW Lead CRM</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #0F172A; padding: 28px; }
          .hdr { border-bottom: 2px solid #011B38; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: baseline; }
          h1 { margin: 0; font-size: 20px; color: #011B38; }
          .meta { font-size: 12px; color: #64748B; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { background: #011B38; color: #FFFFFF; text-align: left; padding: 8px 10px; }
          td { border-bottom: 1px solid #E2E8F0; padding: 7px 10px; }
          tr:nth-child(even) td { background: #F8FAFC; }
        </style>
      </head>
      <body>
        <div class="hdr">
          <h1>${esc(title)}</h1>
          <span class="meta">Generated on ${esc(new Date().toLocaleString("en-IN"))}</span>
        </div>
        <table>
          <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>
            ${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

function StatusWiseLeadsCard({ stages = [] }) {
  const firstStage = stages[0] || { name: "New", count: 0 };
  const bottomStages = stages.length > 5 ? stages.slice(-4) : [];
  const middleStages = stages.length > 5 ? stages.slice(1, -4) : stages.slice(1);
  const maxMiddleCount = Math.max(1, ...middleStages.map((s) => Number(s.count || 0)));

  return (
    <section
      style={{
        background:
          "linear-gradient(145deg, #011326 0%, #012852 52%, #0258B8 100%)",
      }}
      className="flex h-full flex-col justify-between rounded-[16px] p-5 sm:p-6 text-white shadow-[0px_4px_35px_0px_#D2D2D240]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[34px] font-normal leading-none tracking-tight text-white">
            {fmt2(firstStage.count)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#C7F9DF] px-2.5 py-1 text-[11px] font-medium text-[#065F46]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
            {firstStage.name}
          </span>
        </div>

        <h2 className="text-[14px] font-normal text-white/55">
          Pipeline Stage Wise Leads
        </h2>
      </div>

      <div className="my-5 space-y-3">
        {middleStages.length === 0 ? (
          <p className="text-center text-[12.5px] text-white/60 py-4">
            No pipeline stages available.
          </p>
        ) : (
          middleStages.map((item) => {
            const count = Number(item.count || 0);
            const widthPct =
              count === 0
                ? "14%"
                : `${Math.max(18, Math.round((count / maxMiddleCount) * 100))}%`;
            return (
              <div
                key={item.id || item.name}
                className="grid grid-cols-[128px_1fr] sm:grid-cols-[155px_1fr] items-center gap-3"
              >
                <span title={item.name} className="truncate text-[12px] font-light text-white/85">
                  {item.name}
                </span>

                <div className="relative h-6 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    style={{
                      width: widthPct,
                      background: "linear-gradient(90deg, #007CFF 0%, #004799 100%)",
                    }}
                    className="relative flex h-full items-center justify-end rounded-full pr-0.5 transition-all duration-300"
                  >
                    <div className="diagonal-stripes-dark pointer-events-none absolute inset-0 rounded-full opacity-80" />
                    <span className="relative z-10 flex h-5 min-w-[32px] items-center justify-center rounded-full bg-[#030B17] px-2 text-[10.5px] font-medium text-white shadow-sm">
                      {fmt2(count)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {bottomStages.length > 0 && (
        <div className="rounded-xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-[2px]">
          <div className="mb-4 grid grid-cols-4 gap-1.5">
            {bottomStages.map((seg, idx) => (
              <div
                key={seg.id || seg.name}
                className={`h-1.5 rounded-full ${BOTTOM_DOT_STYLES[idx % BOTTOM_DOT_STYLES.length].barClass}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {bottomStages.map((stat, idx) => (
              <div key={stat.id || stat.name}>
                <div className="flex items-center gap-1.5">
                  <span className="text-[20px] font-normal leading-none text-white">
                    {fmt2(stat.count)}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${BOTTOM_DOT_STYLES[idx % BOTTOM_DOT_STYLES.length].dotClass}`}
                  />
                </div>
                <p title={stat.name} className="mt-1.5 truncate text-[11px] font-light text-white/80">
                  {stat.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function TemperatureWiseLeadsCard({ warm = 0, hot = 0, cold = 0 }) {
  const maxTemp = Math.max(1, warm, hot, cold);
  const peakY = (count) => Math.round(235 - (count / maxTemp) * 185);
  const warmY = peakY(warm);
  const hotY = peakY(hot);
  const coldY = peakY(cold);

  return (
    <section className="crm-card flex h-full flex-col justify-between overflow-hidden p-5 sm:p-6">
      <h2 className="text-[14px] font-normal text-[#CECECE]">
        Temperature Wise Leads
      </h2>

      <div className="relative mt-3 flex-1 min-h-[300px]">
        <div className="pointer-events-none absolute inset-0 grid grid-cols-9">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className="h-full border-r border-dashed border-[#EEF2F6]" />
          ))}
        </div>

        <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="relative z-10 h-full w-full">
          <path
            d={`M 8 298 C 45 ${warmY + 30}, 95 ${warmY - 20}, 165 ${warmY} C 235 ${warmY + 20}, 300 ${warmY + 120}, 392 298`}
            fill="none"
            stroke="#E59424"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d={`M 8 298 C 70 ${hotY + 40}, 155 ${hotY - 10}, 215 ${hotY} C 285 ${hotY + 14}, 340 ${hotY + 80}, 392 298`}
            fill="none"
            stroke="#D92D20"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d={`M 8 298 C 55 ${coldY + 30}, 100 ${coldY - 10}, 145 ${coldY} C 195 ${coldY + 16}, 235 ${coldY + 60}, 275 298`}
            fill="none"
            stroke="#2E90FA"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute left-[34%] top-[24%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E59424]" />
          <span className="text-[11px] text-[#475569]">Warm</span>
          <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
            {fmt2(warm)}
          </span>
        </div>

        <div className="absolute right-[4%] top-[53%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D92D20]" />
          <span className="text-[11px] text-[#475569]">Hot</span>
          <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#DC2626]">
            {fmt2(hot)}
          </span>
        </div>

        <div className="absolute left-[34%] bottom-[22%] z-20 inline-flex items-center gap-2 rounded-lg border border-[#F1F5F9] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2E90FA]" />
          <span className="text-[11px] text-[#475569]">Cold</span>
          <span className="rounded bg-[#DBEAFE] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8]">
            {fmt2(cold)}
          </span>
        </div>
      </div>
    </section>
  );
}

function SourceWiseLeadsCard({ sources = [] }) {
  const maxCount = Math.max(1, ...sources.map((s) => Number(s.count || 0)));

  return (
    <section className="crm-card flex h-full flex-col justify-between p-5 sm:p-6">
      <h2 className="mb-4 text-[14px] font-normal text-[#CECECE]">
        Source Wise Leads
      </h2>

      {sources.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-[#94A3B8]">
          No lead source data yet.
        </p>
      ) : (
        <div className="overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div style={{ minWidth: `${Math.max(540, sources.length * 74)}px` }} className="pt-6">
            <div
              style={{ gridTemplateColumns: `repeat(${sources.length}, minmax(0, 1fr))` }}
              className="grid items-end gap-2 sm:gap-3 h-[200px]"
            >
              {sources.map((bar) => {
                const count = Number(bar.count || 0);
                const height =
                  count === 0 ? 18 : Math.max(32, Math.round((count / maxCount) * 164));
                const bgHeight = Math.max(14, Math.round(height * 0.68));
                return (
                  <div key={bar.label} className="relative flex h-full flex-col items-center justify-end">
                    <div
                      style={{ height: `${bgHeight}px` }}
                      className="pointer-events-none absolute bottom-0 right-0 w-[62%] rounded-t-sm bg-gradient-to-b from-[#E2E8F0]/70 to-transparent"
                    />
                    <div className="relative z-10 flex w-[76%] flex-col items-center">
                      <span className="mb-1.5 text-[11px] font-medium text-[#334155]">
                        {fmt2(count)}
                      </span>
                      <div
                        style={{ height: `${height}px` }}
                        className="w-full border-t-[2px] border-[#0284C7] bg-gradient-to-b from-[#BAE6FD]/85 via-[#E0F2FE]/55 to-transparent transition-all duration-300"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{ gridTemplateColumns: `repeat(${sources.length}, minmax(0, 1fr))` }}
              className="mt-3 grid gap-2 sm:gap-3 border-t border-[#F1F5F9] pt-2.5 text-center"
            >
              {sources.map((bar) => (
                <span key={bar.label} className="truncate text-[10.5px] font-light text-[#94A3B8]" title={bar.label}>
                  {bar.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function LostReasonAnalysisCard({ reasons = [] }) {
  const primary = reasons[0] || { label: "No Lost Leads", count: 0 };
  const secondary = reasons[1] || {
    label: reasons.length === 1 ? "Other Reasons" : "No Secondary Reason",
    count: 0,
  };
  const extraReasons = reasons.slice(2, 5);

  return (
    <section className="crm-card flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <h2 className="text-[14px] font-normal text-[#CECECE]">
          Lost Reason Analysis
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-[32px] font-normal leading-none text-[#0F172A]">
            {fmt2(primary.count)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-medium text-[#92400E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            {primary.label}
          </span>
        </div>
      </div>

      <div
        style={{
          background: "linear-gradient(145deg, #011326 0%, #012E61 55%, #0263CC 100%)",
        }}
        className="relative mt-5 flex min-h-[168px] flex-col justify-between overflow-hidden rounded-xl p-4 text-white"
      >
        <div className="flex flex-col items-end gap-2">
          {DOT_MATRIX_ROWS.map((dotCount, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-2">
              {Array.from({ length: dotCount }).map((_, colIdx) => (
                <span
                  key={colIdx}
                  style={{ opacity: Math.max(0.22, 0.95 - rowIdx * 0.14) }}
                  className="h-2.5 w-2.5 rounded-full bg-white"
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-2">
          <div className="text-[32px] font-normal leading-none text-white">
            {fmt2(secondary.count)}
          </div>
          <p className="mt-1.5 text-[11px] font-light text-white/80">
            {secondary.label}
          </p>
          {extraReasons.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-white/65">
              {extraReasons.map((r) => (
                <span key={r.label}>
                  {r.label}: {fmt2(r.count)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const EMPLOYEE_REPORT_COLUMNS = [
  {
    key: "employee",
    header: "Executive",
    headerClassName: "py-2.5 px-3 font-medium",
    cellClassName: "py-3 px-3",
    render: (row) => (
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00213E] text-[11px] font-bold text-white">
          {row.initials}
        </span>
        <div>
          <p className="text-[13.5px] font-medium text-[#1E293B]">{row.name}</p>
          {row.email && <p className="text-[11px] text-[#94A3B8]">{row.email}</p>}
        </div>
      </div>
    ),
  },
  {
    key: "assigned",
    header: "Assigned",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center font-medium text-[#475569]",
  },
  {
    key: "contacted",
    header: "Contacted",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center font-medium text-[#0284C7]",
  },
  {
    key: "completedFU",
    header: "Done FU",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center font-medium text-[#059669]",
  },
  {
    key: "missedFU",
    header: "Missed FU",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center font-medium text-[#DC2626]",
  },
  {
    key: "qualified",
    header: "Qualified",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center font-medium text-[#475569]",
  },
  {
    key: "won",
    header: "Converted",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center",
    render: (row) => (
      <span className="inline-flex min-w-[28px] items-center justify-center rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[11.5px] font-bold text-[#059669]">
        {row.won}
      </span>
    ),
  },
  {
    key: "lost",
    header: "Lost",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center",
    render: (row) => (
      <span
        className={`inline-flex min-w-[28px] items-center justify-center rounded-md px-2 py-0.5 text-[11.5px] font-bold ${
          Number(row.lost) === 0 ? "bg-[#F1F5F9] text-[#64748B]" : "bg-[#FEE2E2] text-[#DC2626]"
        }`}
      >
        {row.lost}
      </span>
    ),
  },
  {
    key: "avgResponse",
    header: "Avg Resp.",
    headerClassName: "py-2.5 px-2.5 text-center font-medium",
    cellClassName: "py-3 px-2.5 text-center text-[12.5px] text-[#475569]",
  },
  {
    key: "wonValueFormatted",
    header: "Won Value",
    headerClassName: "py-2.5 px-2.5 text-right font-medium",
    cellClassName: "py-3 px-2.5 text-right font-medium text-[#0F172A]",
  },
  {
    key: "wonPercent",
    header: "Won %",
    headerClassName: "py-2.5 px-3 text-right font-medium",
    cellClassName: "py-3 px-3 text-right font-semibold text-[#0F172A]",
    render: (row) => <span>{row.wonPercent}%</span>,
  },
];

function SalesReportsView({ salesData, productSales = [] }) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const maxWonMonth = Math.max(1, ...(salesData.monthlyWon || [0]));
  const totalLeads = Math.max(1, salesData.totalLeads);

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Sales Pipeline &amp; Deals</p>
          <p className="mt-2 text-[32px] font-normal text-[#0F172A]">
            {fmt2(salesData.dealCount)}
          </p>
          <p className="mt-1 text-[11.5px] text-[#64748B]">
            Pipeline Leads: {salesData.totalLeads}
          </p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Won &amp; Lost Deals</p>
          <p className="mt-2 text-[32px] font-normal text-[#059669]">
            {fmt2(salesData.wonDealsCount)}
          </p>
          <p className="mt-1 text-[11.5px] text-[#DC2626]">
            Lost Deals: {salesData.lostDealsCount} · Lost Leads: {salesData.lostLeads}
          </p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Conversion Rate</p>
          <p className="mt-2 text-[32px] font-normal text-[#00437B]">
            {salesData.winRate}%
          </p>
          <p className="mt-1 text-[11.5px] text-[#64748B]">
            Open Leads: {salesData.openLeads}
          </p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Revenue &amp; Forecast</p>
          <p className="mt-2 text-[26px] font-normal text-[#0F172A]">
            {fmtCurrency(salesData.wonValue || salesData.wonBudget)}
          </p>
          <p className="mt-1 text-[11.5px] text-[#059669]">
            Expected Forecast: {fmtCurrency(salesData.expectedForecast)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div
          style={{
            background: "linear-gradient(145deg, #011326 0%, #012852 52%, #0258B8 100%)",
          }}
          className="lg:col-span-5 rounded-[16px] p-5 sm:p-6 text-white flex flex-col justify-between"
        >
          <h2 className="text-[14px] font-normal text-white/70">
            Sales Outcome &amp; Deal Summary
          </h2>

          <div className="my-5 space-y-4">
            {[
              { label: "Won", count: salesData.wonLeads, color: "bg-[#10B981]" },
              { label: "Open / In Progress", count: salesData.openLeads, color: "bg-[#38BDF8]" },
              { label: "Lost", count: salesData.lostLeads, color: "bg-[#EF4444]" },
            ].map((item) => {
              const pct = Math.round((item.count / totalLeads) * 100);
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-white/85">{item.label}</span>
                    <span className="text-white font-medium">
                      {fmt2(item.count)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(4, pct)}%` }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 crm-card p-5 sm:p-6 flex flex-col justify-between">
          <h2 className="text-[14px] font-normal text-[#CECECE]">
            Sales Forecast &amp; Monthly Won ({new Date().getFullYear()})
          </h2>

          <div className="mt-4 grid grid-cols-12 items-end gap-2 h-[185px]">
            {months.map((m, idx) => {
              const c = Number((salesData.monthlyWon || [])[idx] || 0);
              const h = c === 0 ? 12 : Math.max(24, Math.round((c / maxWonMonth) * 150));
              return (
                <div key={m} className="flex flex-col items-center justify-end h-full">
                  <span className="mb-1 text-[10.5px] font-medium text-[#334155]">{c}</span>
                  <div
                    style={{ height: `${h}px` }}
                    className="w-full rounded-t-[5px] bg-gradient-to-t from-[#011B36] to-[#007CFF]"
                  />
                  <span className="mt-1.5 text-[10px] text-[#94A3B8]">{m}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product-wise Sales */}
      <div className="crm-card p-5 sm:p-6">
        <h2 className="mb-3 text-[14px] font-normal text-[#CECECE]">
          Product-wise Sales
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-[#F3F9FF] text-[#64748B]">
                <th className="py-2.5 px-3 font-medium">Product / Service</th>
                <th className="py-2.5 px-3 text-center font-medium">Total Opportunities</th>
                <th className="py-2.5 px-3 text-center font-medium">Won</th>
                <th className="py-2.5 px-3 text-right font-medium">Won Revenue</th>
                <th className="py-2.5 px-3 text-right font-medium">Expected Forecast</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {productSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#94A3B8]">
                    No product-wise sales data yet.
                  </td>
                </tr>
              ) : (
                productSales.map((p) => (
                  <tr key={p.product}>
                    <td className="py-3 px-3 font-medium text-[#0F172A]">{p.product}</td>
                    <td className="py-3 px-3 text-center text-[#475569]">{p.totalCount}</td>
                    <td className="py-3 px-3 text-center text-[#059669] font-medium">{p.wonCount}</td>
                    <td className="py-3 px-3 text-right font-medium text-[#0F172A]">
                      {fmtCurrency(p.totalValue)}
                    </td>
                    <td className="py-3 px-3 text-right text-[#0284C7] font-medium">
                      {fmtCurrency(p.forecastValue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EmployeePerformanceView({ rows = [] }) {
  const totals = rows.reduce(
    (acc, r) => ({
      assigned: acc.assigned + r.assignedCount,
      completedFU: acc.completedFU + r.completedFollowUps,
      missedFU: acc.missedFU + r.missedFollowUps,
      wonValue: acc.wonValue + r.wonDealValue,
    }),
    { assigned: 0, completedFU: 0, missedFU: 0, wonValue: 0 }
  );

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="crm-card p-4">
          <p className="text-[12px] text-[#94A3B8]">Executive Assignments</p>
          <p className="mt-1.5 text-[28px] font-normal text-[#0F172A]">{fmt2(totals.assigned)}</p>
        </div>
        <div className="crm-card p-4">
          <p className="text-[12px] text-[#94A3B8]">Completed Follow-ups</p>
          <p className="mt-1.5 text-[28px] font-normal text-[#059669]">{fmt2(totals.completedFU)}</p>
        </div>
        <div className="crm-card p-4">
          <p className="text-[12px] text-[#94A3B8]">Missed Follow-ups</p>
          <p className="mt-1.5 text-[28px] font-normal text-[#DC2626]">{fmt2(totals.missedFU)}</p>
        </div>
        <div className="crm-card p-4">
          <p className="text-[12px] text-[#94A3B8]">Total Won Deal Value</p>
          <p className="mt-1.5 text-[24px] font-normal text-[#00437B]">{fmtCurrency(totals.wonValue)}</p>
        </div>
      </div>

      <div className="crm-card p-4 sm:p-5 flex flex-col max-h-[450px]">
        <p className="text-[14px] font-normal text-[#CECECE] mb-3 shrink-0">
          Employee Performance
        </p>

        <DataTable
          columns={EMPLOYEE_REPORT_COLUMNS}
          data={rows}
          rowKey="id"
          emptyMessage="No employee performance data yet."
          minWidthClass="min-w-[960px]"
          className="flex-1 min-h-0 flex flex-col"
          scrollContainerClassName="flex-1 min-h-0 overflow-y-auto"
          headerRowClassName="sticky top-0 z-10 bg-[#F3F9FF] border-b border-[#F1F5F9] font-delight text-[13px] font-medium text-[#64748B]"
          rowClassName="h-[64px] hover:bg-[#F8FAFC]/80 transition-colors"
        />
      </div>
    </div>
  );
}

function MarketingReportsView({ sourceBars = [], campaignRows = [] }) {
  const totalBudget = campaignRows.reduce((acc, c) => acc + c.budget, 0);
  const totalSpend = campaignRows.reduce((acc, c) => acc + c.actualSpend, 0);
  const totalCampLeads = campaignRows.reduce((acc, c) => acc + c.leadCount, 0);
  const totalCampWon = campaignRows.reduce((acc, c) => acc + c.wonCount, 0);
  const avgCpl = totalCampLeads > 0 ? Math.round(totalSpend / totalCampLeads) : 0;
  const avgCpa = totalCampWon > 0 ? Math.round(totalSpend / totalCampWon) : 0;
  const campConvRate =
    totalCampLeads > 0 ? Number(((totalCampWon / totalCampLeads) * 100).toFixed(1)) : 0;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Campaign Expenditure</p>
          <p className="mt-2 text-[26px] font-normal text-[#0F172A]">{fmtCurrency(totalSpend)}</p>
          <p className="mt-1 text-[11px] text-[#64748B]">Budget: {fmtCurrency(totalBudget)}</p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Campaign-wise Leads</p>
          <p className="mt-2 text-[32px] font-normal text-[#0F172A]">{fmt2(totalCampLeads)}</p>
          <p className="mt-1 text-[11px] text-[#059669]">Converted: {totalCampWon}</p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Cost per Lead (CPL)</p>
          <p className="mt-2 text-[26px] font-normal text-[#00437B]">{fmtCurrency(avgCpl)}</p>
          <p className="mt-1 text-[11px] text-[#64748B]">Cost per Acquisition: {fmtCurrency(avgCpa)}</p>
        </div>

        <div className="crm-card p-5">
          <p className="text-[12.5px] text-[#94A3B8]">Campaign Conversion Rate</p>
          <p className="mt-2 text-[32px] font-normal text-[#059669]">{campConvRate}%</p>
          <p className="mt-1 text-[11px] text-[#64748B]">Active Sources: {sourceBars.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6">
          <SourceWiseLeadsCard sources={sourceBars} />
        </div>

        <div className="lg:col-span-6 crm-card p-5 sm:p-6 flex flex-col max-h-[340px]">
          <h2 className="mb-3 text-[14px] font-normal text-[#CECECE] shrink-0">
            Campaign Performance &amp; ROI
          </h2>

          {campaignRows.length === 0 ? (
            <p className="py-12 text-center text-[13px] text-[#94A3B8]">
              No campaigns found yet.
            </p>
          ) : (
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="sticky top-0 bg-[#F3F9FF] text-[#64748B]">
                    <th className="py-2 px-2.5 font-medium">Campaign</th>
                    <th className="py-2 px-2 text-center font-medium">Leads</th>
                    <th className="py-2 px-2 text-center font-medium">Conv %</th>
                    <th className="py-2 px-2 text-right font-medium">Spend</th>
                    <th className="py-2 px-2 text-right font-medium">CPL</th>
                    <th className="py-2 px-2.5 text-right font-medium">CPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {campaignRows.map((c) => (
                    <tr key={c.id || c.name}>
                      <td className="py-2.5 px-2.5">
                        <p className="font-medium text-[#0F172A]">{c.name}</p>
                        <p className="text-[10.5px] capitalize text-[#64748B]">{c.status}</p>
                      </td>
                      <td className="py-2.5 px-2 text-center">{c.leadCount}</td>
                      <td className="py-2.5 px-2 text-center text-[#059669] font-medium">
                        {c.conversionRate}%
                      </td>
                      <td className="py-2.5 px-2 text-right">{fmtCurrency(c.actualSpend)}</td>
                      <td className="py-2.5 px-2 text-right">{fmtCurrency(c.cpl)}</td>
                      <td className="py-2.5 px-2.5 text-right">{fmtCurrency(c.cpa)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState("leads");
  const [search, setSearch] = useState("");
  const [nowMs] = useState(() => Date.now());

  // Filters
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [teamId, setTeamId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [sourceId, setSourceId] = useState("");

  // Raw fetched datasets
  const [rawStages, setRawStages] = useState([]);
  const [rawLeads, setRawLeads] = useState([]);
  const [rawDeals, setRawDeals] = useState([]);
  const [rawFollowUps, setRawFollowUps] = useState([]);
  const [rawUsers, setRawUsers] = useState([]);
  const [rawTeams, setRawTeams] = useState([]);
  const [rawSources, setRawSources] = useState([]);
  const [rawCampaigns, setRawCampaigns] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadAll = async () => {
      try {
        const [
          pipelineRes,
          leadsRes,
          dealsRes,
          followUpsRes,
          usersRes,
          teamsRes,
          sourcesRes,
          campaignsRes,
        ] = await Promise.all([
          axiosGet("/dashboard/pipeline").catch(() => null),
          axiosGet("/leads", { limit: 100, page: 1 }).catch(() => null),
          axiosGet("/deals", { limit: 100 }).catch(() => null),
          axiosGet("/follow-ups", { limit: 100, page: 1 }).catch(() => null),
          axiosGet("/users", { limit: 100 }).catch(() => null),
          axiosGet("/teams", { limit: 100 }).catch(() => null),
          axiosGet("/lead-sources").catch(() => null),
          axiosGet("/reports/campaign-expenses").catch(() => null),
        ]);
        if (!mounted) return;

        let leadRows = Array.isArray(leadsRes?.data)
          ? leadsRes.data
          : Array.isArray(leadsRes?.data?.leads)
            ? leadsRes.data.leads
            : Array.isArray(leadsRes?.data?.rows)
              ? leadsRes.data.rows
              : [];
        const totalPages = Number(
          leadsRes?.pagination?.totalPages ?? leadsRes?.meta?.totalPages ?? 1
        );
        if (totalPages > 1) {
          const extra = await Promise.all(
            Array.from({ length: Math.min(totalPages - 1, 9) }, (_, i) =>
              axiosGet("/leads", { limit: 100, page: i + 2 }).catch(() => null)
            )
          );
          if (!mounted) return;
          extra.forEach((pg) => {
            const rows = Array.isArray(pg?.data)
              ? pg.data
              : Array.isArray(pg?.data?.leads)
                ? pg.data.leads
                : [];
            leadRows = leadRows.concat(rows);
          });
        }
        setRawLeads(leadRows);

        if (Array.isArray(pipelineRes?.data) && pipelineRes.data.length > 0) {
          const first = pipelineRes.data[0];
          const stgs = Array.isArray(first?.stages)
            ? (pipelineRes.data.find((p) => p.isDefault)?.stages || first.stages)
            : pipelineRes.data;
          setRawStages(
            [...stgs].sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
          );
        }

        setRawDeals(
          Array.isArray(dealsRes?.data)
            ? dealsRes.data
            : Array.isArray(dealsRes?.data?.deals)
              ? dealsRes.data.deals
              : []
        );
        setRawFollowUps(
          Array.isArray(followUpsRes?.data)
            ? followUpsRes.data
            : Array.isArray(followUpsRes?.data?.followUps)
              ? followUpsRes.data.followUps
              : []
        );
        setRawUsers(
          Array.isArray(usersRes?.data)
            ? usersRes.data
            : Array.isArray(usersRes?.data?.users)
              ? usersRes.data.users
              : []
        );
        setRawTeams(
          Array.isArray(teamsRes?.data)
            ? teamsRes.data
            : Array.isArray(teamsRes?.data?.teams)
              ? teamsRes.data.teams
              : []
        );
        setRawSources(
          Array.isArray(sourcesRes?.data)
            ? sourcesRes.data
            : Array.isArray(sourcesRes?.data?.rows)
              ? sourcesRes.data.rows
              : []
        );
        setRawCampaigns(Array.isArray(campaignsRes?.data) ? campaignsRes.data : []);
      } catch {
        // Keep empty defaults if unauthenticated
      }
    };
    loadAll();
    return () => {
      mounted = false;
    };
  }, []);

  const teamUserIdSet = useMemo(() => {
    if (!teamId) return null;
    const ids = new Set();
    rawUsers.forEach((u) => {
      if (u.teamId === teamId || u.team?.id === teamId) ids.add(u.id);
    });
    return ids;
  }, [teamId, rawUsers]);

  const filteredLeads = useMemo(() => {
    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null;
    const endMs = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null;
    const q = search.trim().toLowerCase();

    return rawLeads.filter((l) => {
      const createdMs = l.createdAt ? new Date(l.createdAt).getTime() : null;
      if (startMs && createdMs && createdMs < startMs) return false;
      if (endMs && createdMs && createdMs > endMs) return false;
      const uid = l.assignedToId || l.assignedTo?.id;
      if (employeeId && uid !== employeeId) return false;
      if (teamUserIdSet && (!uid || !teamUserIdSet.has(uid))) return false;
      const sid = l.sourceId || l.source?.id;
      if (sourceId && sid !== sourceId) return false;
      if (q) {
        const hay = `${l.firstName || ""} ${l.lastName || ""} ${l.organization?.name || ""} ${l.source?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rawLeads, startDate, endDate, employeeId, teamUserIdSet, sourceId, search]);

  const filteredDeals = useMemo(() => {
    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null;
    const endMs = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null;
    return rawDeals.filter((d) => {
      const createdMs = d.createdAt ? new Date(d.createdAt).getTime() : null;
      if (startMs && createdMs && createdMs < startMs) return false;
      if (endMs && createdMs && createdMs > endMs) return false;
      const uid = d.ownerId || d.owner?.id;
      if (employeeId && uid !== employeeId) return false;
      if (teamUserIdSet && (!uid || !teamUserIdSet.has(uid))) return false;
      return true;
    });
  }, [rawDeals, startDate, endDate, employeeId, teamUserIdSet]);

  const analytics = useMemo(() => {
    const stageById = new Map(rawStages.map((s) => [s.id, s]));
    const openStages = rawStages.filter((s) => s.outcome !== "lost");
    const lastOpenStageId = openStages[openStages.length - 1]?.id;
    const qualifiedStage = rawStages.find(
      (s) => s.key === "qualified" || String(s.name || "").toLowerCase() === "qualified"
    );
    const qualifiedMinPos = qualifiedStage ? Number(qualifiedStage.position) : 3;

    const stageLeadCounts = new Map();
    const sourceCountMap = new Map();
    const lostReasonMap = new Map();
    const dateMap = new Map();
    const agingMap = { "0-7 Days": 0, "8-14 Days": 0, "15-30 Days": 0, "30+ Days": 0 };

    let assignedLeads = 0;
    let unassignedLeads = 0;
    let totalAgeDays = 0;
    let warm = 0;
    let hot = 0;
    let cold = 0;
    let wonLeads = 0;
    let lostLeads = 0;
    let openLeads = 0;
    let wonBudget = 0;
    let totalBudget = 0;
    const monthlyWon = Array(12).fill(0);
    const currentYear = new Date(nowMs).getFullYear();

    filteredLeads.forEach((l) => {
      if (l.assignedToId || l.assignedTo?.id) assignedLeads += 1;
      else unassignedLeads += 1;

      const sid = l.stageId || l.stage?.id;
      if (sid) stageLeadCounts.set(sid, (stageLeadCounts.get(sid) || 0) + 1);

      const t = String(l.temperature || "").toLowerCase();
      if (t === "warm") warm += 1;
      else if (t === "hot") hot += 1;
      else if (t === "cold") cold += 1;

      const srcLabel = l.source?.name || l.sourceDetails?.provider || "Direct";
      sourceCountMap.set(srcLabel, (sourceCountMap.get(srcLabel) || 0) + 1);

      if (l.createdAt) {
        const dt = new Date(l.createdAt);
        if (!Number.isNaN(dt.getTime())) {
          const dayKey = dt.toISOString().slice(0, 10);
          dateMap.set(dayKey, (dateMap.get(dayKey) || 0) + 1);
          const age = Math.max(0, Math.floor((nowMs - dt.getTime()) / (1000 * 60 * 60 * 24)));
          totalAgeDays += age;
          if (age <= 7) agingMap["0-7 Days"] += 1;
          else if (age <= 14) agingMap["8-14 Days"] += 1;
          else if (age <= 30) agingMap["15-30 Days"] += 1;
          else agingMap["30+ Days"] += 1;
        }
      }

      const st = stageById.get(sid) || l.stage;
      const outcome = st?.outcome || "open";
      const key = String(st?.key || "").toLowerCase();
      const isLost = l.status === "lost" || outcome === "lost" || key === "closed_lost";
      const isWon =
        l.status === "won" ||
        outcome === "won" ||
        key === "closed_won" ||
        (lastOpenStageId && sid === lastOpenStageId);

      const budget = Number(l.budget || 0);
      totalBudget += budget;

      if (isLost) {
        lostLeads += 1;
        const reason =
          (typeof l.lostReason === "object"
            ? l.lostReason?.name || l.lostReason?.reason
            : l.lostReason) || "Unspecified Reason";
        lostReasonMap.set(reason, (lostReasonMap.get(reason) || 0) + 1);
      } else if (isWon) {
        wonLeads += 1;
        wonBudget += budget;
        const dt = new Date(l.createdAt);
        if (!Number.isNaN(dt.getTime()) && dt.getFullYear() === currentYear) {
          monthlyWon[dt.getMonth()] += 1;
        }
      } else {
        openLeads += 1;
      }
    });

    const stages = rawStages.map((s) => ({
      id: s.id,
      name: s.name || s.stageName || "Stage",
      count: stageLeadCounts.get(s.id) || 0,
    }));

    const sourceBars = (rawSources.length > 0 ? rawSources : Array.from(sourceCountMap.keys()).map((name) => ({ name }))).map(
      (s) => ({
        label: s.name || "Source",
        count: sourceCountMap.get(s.name) || 0,
      })
    );

    const lostReasons = Array.from(lostReasonMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    const dateWiseLeads = Array.from(dateMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-10)
      .map(([date, count]) => ({ date, count }));

    const agingBuckets = Object.entries(agingMap).map(([label, count]) => ({ label, count }));

    const wonDeals = filteredDeals.filter((d) => d.status === "won");
    const lostDeals = filteredDeals.filter((d) => d.status === "lost");
    const wonValue = wonDeals.reduce((sum, d) => sum + Number(d.value || 0), 0);
    const expectedForecast = filteredDeals
      .filter((d) => d.status === "open")
      .reduce(
        (sum, d) => sum + Math.round((Number(d.value || 0) * Number(d.probability || 0)) / 100),
        0
      );

    const prodMap = new Map();
    filteredDeals.forEach((d) => {
      const m = (d.notes || "").match(/\[Product:\s*([^\]]+)\]/i);
      const prod = m?.[1] || d.name || "CRM Opportunity";
      const cur = prodMap.get(prod) || { product: prod, totalCount: 0, wonCount: 0, totalValue: 0, forecastValue: 0 };
      cur.totalCount += 1;
      const val = Number(d.value || 0);
      if (d.status === "won") {
        cur.wonCount += 1;
        cur.totalValue += val;
      } else if (d.status === "open") {
        cur.forecastValue += Math.round((val * Number(d.probability || 0)) / 100);
      }
      prodMap.set(prod, cur);
    });

    const eligibleUsers = rawUsers.filter((u) => {
      if (u.role?.isSystemRole || u.role?.name === "Super Admin") return false;
      if (employeeId && u.id !== employeeId) return false;
      if (teamUserIdSet && !teamUserIdSet.has(u.id)) return false;
      return true;
    });

    const nowDate = new Date();
    const employeeRows = eligibleUsers
      .map((u) => {
        const name = `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email || "Executive";
        const empLeads = filteredLeads.filter((l) => (l.assignedToId || l.assignedTo?.id) === u.id);
        let contacted = 0;
        let qualified = 0;
        let won = 0;
        let lost = 0;
        let respSum = 0;
        let respCount = 0;

        empLeads.forEach((l) => {
          const st = stageById.get(l.stageId || l.stage?.id) || l.stage;
          const pos = Number(st?.position ?? 0);
          const outcome = st?.outcome || "open";
          const key = String(st?.key || "").toLowerCase();
          if (pos > 2) contacted += 1;
          if (l.createdAt && l.updatedAt && pos > 1) {
            const hrs =
              (new Date(l.updatedAt).getTime() - new Date(l.createdAt).getTime()) /
              (1000 * 60 * 60);
            if (hrs >= 0) {
              respSum += hrs;
              respCount += 1;
            }
          }
          const isLost = l.status === "lost" || outcome === "lost" || key === "closed_lost";
          const isWon =
            l.status === "won" ||
            outcome === "won" ||
            key === "closed_won" ||
            (lastOpenStageId && (l.stageId || l.stage?.id) === lastOpenStageId);
          if (isLost) lost += 1;
          else if (isWon) {
            won += 1;
            qualified += 1;
          } else if (pos >= qualifiedMinPos) {
            qualified += 1;
          }
        });

        const empFUs = rawFollowUps.filter((f) => f.assignedToId === u.id);
        const completedFollowUps = empFUs.filter((f) => f.status === "completed").length;
        const missedFollowUps = empFUs.filter(
          (f) =>
            f.status !== "completed" &&
            f.status !== "cancelled" &&
            f.scheduledAt &&
            new Date(f.scheduledAt) < nowDate
        ).length;
        const wonDealValue = wonDeals
          .filter((d) => (d.ownerId || d.owner?.id) === u.id)
          .reduce((s, d) => s + Number(d.value || 0), 0);

        const assigned = empLeads.length;
        const avgResponseHours = respCount > 0 ? Number((respSum / respCount).toFixed(1)) : 0;
        const wonPercent = assigned > 0 ? Number(((won / assigned) * 100).toFixed(1)) : 0;
        const initials = name
          .split(/\s+/)
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        return {
          id: u.id,
          name,
          email: u.email || "",
          initials: initials || "EX",
          assignedCount: assigned,
          contactedCount: contacted,
          completedFollowUps,
          missedFollowUps,
          qualifiedCount: qualified,
          wonCount: won,
          lostCount: lost,
          avgResponseHours,
          wonDealValue,
          assigned: fmt2(assigned),
          contacted: fmt2(contacted),
          completedFU: fmt2(completedFollowUps),
          missedFU: fmt2(missedFollowUps),
          qualified: fmt2(qualified),
          won: fmt2(won),
          lost: String(lost),
          avgResponse: `${avgResponseHours}h`,
          wonValueFormatted: fmtCurrency(wonDealValue),
          wonPercent,
        };
      })
      .sort((a, b) => b.assignedCount - a.assignedCount);

    const campaignRows = rawCampaigns.map((c) => {
      const budget = Number(c.budget || 0);
      const actualSpend = Number(c.actualSpend || 0);
      const campLeads = filteredLeads.filter((l) => l.campaignId === c.id);
      const campWon = campLeads.filter(
        (l) =>
          l.status === "won" ||
          l.stage?.outcome === "won" ||
          (lastOpenStageId && (l.stageId || l.stage?.id) === lastOpenStageId)
      ).length;
      const leadCount = campLeads.length;
      const cpl = leadCount > 0 ? Math.round(actualSpend / leadCount) : 0;
      const cpa = campWon > 0 ? Math.round(actualSpend / campWon) : 0;
      const conversionRate =
        leadCount > 0 ? Number(((campWon / leadCount) * 100).toFixed(1)) : 0;
      return {
        id: c.id,
        name: c.name,
        status: c.status || "active",
        budget,
        actualSpend,
        leadCount,
        wonCount: campWon,
        cpl,
        cpa,
        conversionRate,
      };
    });

    const totalLeads = filteredLeads.length;
    const winRate = totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0;

    return {
      leadSummary: {
        totalLeads,
        assignedLeads,
        unassignedLeads,
        avgAgeDays: totalLeads > 0 ? Math.round(totalAgeDays / totalLeads) : 0,
      },
      stages,
      tempCounts: { warm, hot, cold },
      sourceBars,
      lostReasons,
      dateWiseLeads,
      agingBuckets,
      salesData: {
        totalLeads,
        wonLeads,
        lostLeads,
        openLeads,
        winRate,
        totalBudget,
        wonBudget,
        wonValue,
        expectedForecast,
        dealCount: filteredDeals.length,
        wonDealsCount: wonDeals.length,
        lostDealsCount: lostDeals.length,
        monthlyWon,
      },
      productSales: Array.from(prodMap.values()),
      employeeRows,
      campaignRows,
    };
  }, [rawStages, filteredLeads, filteredDeals, rawFollowUps, rawUsers, rawSources, rawCampaigns, employeeId, teamUserIdSet, nowMs]);

  const firstStage = analytics.stages[0];
  const bottomStages = analytics.stages.length > 5 ? analytics.stages.slice(-4) : [];
  const middleStages = analytics.stages.length > 5 ? analytics.stages.slice(1, -4) : analytics.stages.slice(1);

  const exportPayload = {
    ...analytics,
    firstStage,
    middleStages,
    bottomStages,
  };

  return (
    <DashboardShell activeNav="admin" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Reports & Analytics"
          subtitle="Filtered insights across Leads, Sales, Employee Performance, and Marketing."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => exportSelectedPdf(activeTab, exportPayload)}
                className="bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Export PDF
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => exportReportExcel(exportPayload)}
                className="bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Export Excel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => exportReportCsv(exportPayload)}
                className="bg-[#00213E] text-white hover:bg-[#00162B]"
              >
                Export CSV
              </Button>
            </div>
          }
        />

        <Tabs
          variant="dark"
          className="w-full"
          value={activeTab}
          onChange={setActiveTab}
          options={REPORT_TABS}
        />

        {/* Global Filters: Date, Team, Employee, Source */}
        <div className="crm-card p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] gap-3 items-end">
          <div>
            <label className="mb-1 block text-[11px] text-[#64748B]">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#64748B]">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[12.5px] text-[#0F172A] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <Dropdown
            variant="light"
            label="Team"
            value={teamId}
            onChange={setTeamId}
            options={[
              { label: "All Teams", value: "" },
              ...rawTeams.map((t) => ({ label: t.name, value: t.id })),
            ]}
          />
          <Dropdown
            variant="light"
            label="Employee"
            value={employeeId}
            onChange={setEmployeeId}
            options={[
              { label: "All Employees", value: "" },
              ...rawUsers
                .filter((u) => !u.role?.isSystemRole && u.role?.name !== "Super Admin")
                .map((u) => ({
                  label: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email,
                  value: u.id,
                })),
            ]}
          />
          <Dropdown
            variant="light"
            label="Source"
            value={sourceId}
            onChange={setSourceId}
            options={[
              { label: "All Sources", value: "" },
              ...rawSources.map((s) => ({ label: s.name, value: s.id })),
            ]}
          />
          {(startDate || endDate || teamId || employeeId || sourceId) && (
            <Button
              variant="soft"
              size="md"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setTeamId("");
                setEmployeeId("");
                setSourceId("");
              }}
            >
              Reset
            </Button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === "leads" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="crm-card p-4">
                <p className="text-[12px] text-[#94A3B8]">Lead Summary</p>
                <p className="mt-1.5 text-[28px] font-normal text-[#0F172A]">
                  {fmt2(analytics.leadSummary.totalLeads)}
                </p>
              </div>
              <div className="crm-card p-4">
                <p className="text-[12px] text-[#94A3B8]">Assigned Leads</p>
                <p className="mt-1.5 text-[28px] font-normal text-[#059669]">
                  {fmt2(analytics.leadSummary.assignedLeads)}
                </p>
              </div>
              <div className="crm-card p-4">
                <p className="text-[12px] text-[#94A3B8]">Unassigned Leads</p>
                <p className="mt-1.5 text-[28px] font-normal text-[#D97706]">
                  {fmt2(analytics.leadSummary.unassignedLeads)}
                </p>
              </div>
              <div className="crm-card p-4">
                <p className="text-[12px] text-[#94A3B8]">Avg Lead Aging</p>
                <p className="mt-1.5 text-[28px] font-normal text-[#00437B]">
                  {analytics.leadSummary.avgAgeDays} days
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7">
                <StatusWiseLeadsCard stages={analytics.stages} />
              </div>
              <div className="lg:col-span-5">
                <TemperatureWiseLeadsCard
                  warm={analytics.tempCounts.warm}
                  hot={analytics.tempCounts.hot}
                  cold={analytics.tempCounts.cold}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8">
                <SourceWiseLeadsCard sources={analytics.sourceBars} />
              </div>
              <div className="lg:col-span-4">
                <LostReasonAnalysisCard reasons={analytics.lostReasons} />
              </div>
            </div>

            {/* Date-wise Leads & Lead Aging */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7 crm-card p-5 sm:p-6">
                <h2 className="mb-3 text-[14px] font-normal text-[#CECECE]">
                  Date-wise Leads
                </h2>
                {analytics.dateWiseLeads.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#94A3B8]">No date-wise lead data.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {analytics.dateWiseLeads.map((d) => (
                      <div key={d.date} className="rounded-xl bg-[#F8FAFC] p-3 text-center">
                        <p className="text-[20px] font-medium text-[#00437B]">{fmt2(d.count)}</p>
                        <p className="mt-1 text-[11px] text-[#64748B]">{d.date}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 crm-card p-5 sm:p-6">
                <h2 className="mb-3 text-[14px] font-normal text-[#CECECE]">
                  Lead Aging
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {analytics.agingBuckets.map((b) => (
                    <div key={b.label} className="rounded-xl border border-[#EEF2F6] p-3">
                      <p className="text-[11.5px] text-[#64748B]">{b.label}</p>
                      <p className="mt-1 text-[22px] font-medium text-[#0F172A]">{fmt2(b.count)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "sales" && (
          <SalesReportsView salesData={analytics.salesData} productSales={analytics.productSales} />
        )}

        {activeTab === "employee" && (
          <EmployeePerformanceView rows={analytics.employeeRows} />
        )}

        {activeTab === "marketing" && (
          <MarketingReportsView
            sourceBars={analytics.sourceBars}
            campaignRows={analytics.campaignRows}
          />
        )}
      </div>
    </DashboardShell>
  );
}
