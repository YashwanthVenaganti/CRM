"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Modal from "@/Components/common/Modal";
import Button from "@/Components/common/Button";

const MONTHS = ["November 2026", "December 2026", "January 2027"];

const FILTER_TABS = [
  { id: "all", label: "View All", icon: "list" },
  { id: "followup", label: "Follow up/Meeting", icon: "meeting" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
];

const INITIAL_COLUMNS = [
  { key: "mon-30", label: "MON 30", muted: true },
  { key: "tue-1", label: "TUE 1", muted: false },
  { key: "wed-2", label: "WED 2", muted: false },
  { key: "thu-3", label: "THU 3", muted: false },
  { key: "fri-4", label: "FRI 4", muted: false },
];

const EXTRA_WEEKEND_COLUMNS = [
  { key: "sat-5", label: "SAT 5", muted: false },
  { key: "sun-6", label: "SUN 6", muted: false },
];

const TIME_ROWS = [
  {
    id: "row-1",
    timeLabel: "9:00AM",
    pillBg: "bg-[#0070E0]",
    dotBg: "bg-[#0070E0]",
    lineColor: "border-[#0070E0]/55",
  },
  {
    id: "row-2",
    timeLabel: "10:00AM",
    pillBg: "bg-[#D97706]",
    dotBg: "bg-[#D97706]",
    lineColor: "border-[#D97706]/55",
  },
  {
    id: "row-3",
    timeLabel: "11:00AM",
    pillBg: "bg-[#059669]",
    dotBg: "bg-[#059669]",
    lineColor: "border-[#059669]/55",
  },
  {
    id: "row-4",
    timeLabel: "12:00PM",
    pillBg: "bg-[#0891B2]",
    dotBg: "bg-[#0891B2]",
    lineColor: "border-[#0891B2]/55",
  },
  {
    id: "row-5",
    timeLabel: "1:00PM",
    pillBg: "bg-[#4F46E5]",
    dotBg: "bg-[#4F46E5]",
    lineColor: "border-[#4F46E5]/55",
  },
];

const INITIAL_EVENTS = [
  {
    id: "ev-call-1",
    rowId: "row-1",
    colKey: "tue-1",
    category: "followup",
    timeRange: "9:00AM - 10:00AM",
    tag: "Call",
    person: "Pooja Desai",
    subtitle: "Initial Project Discussion",
    cardBg: "bg-[#E3F1FF]",
    badgeBg: "bg-[#0070E0]",
    tagBg: "bg-[#EFF6FF] text-[#1D4ED8]",
    tagDot: "bg-[#1D4ED8]",
  },
  {
    id: "ev-meeting-1",
    rowId: "row-2",
    colKey: "wed-2",
    category: "followup",
    timeRange: "9:00AM - 10:00AM",
    tag: "Meeting",
    person: "Arjun Mehta",
    subtitle: "Website Design Review",
    cardBg: "bg-[#FCEBD9]",
    badgeBg: "bg-[#D97706]",
    tagBg: "bg-[#FFF7ED] text-[#C2410C]",
    tagDot: "bg-[#C2410C]",
  },
  {
    id: "ev-tasks-1",
    rowId: "row-3",
    colKey: "tue-1",
    category: "tasks",
    timeRange: "11:00AM - 11:30AM",
    tag: "Tasks",
    cardBg: "bg-[#E2F8D9]",
    badgeBg: "bg-[#16A34A]",
    tagBg: "bg-[#ECFDF5] text-[#15803D]",
    tagDot: "bg-[#15803D]",
    tasks: [
      {
        id: "t-1",
        owner: "John Mavick",
        title: "Schedule Technical Discovery call with Patel Motors",
        priority: "High",
        priorityTone: "bg-[#FEE2E2] text-[#DC2626]",
        status: "In-Progress",
        statusTone: "bg-[#FEF3C7] text-[#B45309]",
      },
      {
        id: "t-2",
        owner: "Sneha Reddy",
        title: "Prepare CRM Proposal for VERMA Constructions",
        priority: "Low",
        priorityTone: "bg-[#F1F5F9] text-[#64748B]",
        status: "Completed",
        statusTone: "bg-[#DCFCE7] text-[#15803D]",
      },
    ],
  },
  {
    id: "ev-whatsapp-1",
    rowId: "row-4",
    colKey: "fri-4",
    category: "followup",
    timeRange: "11:00AM - 12:00AM",
    tag: "Whatsapp",
    person: "Nithin JK",
    subtitle: "Marketing Strategy Review",
    cardBg: "bg-[#E0F7FA]",
    badgeBg: "bg-[#0891B2]",
    tagBg: "bg-[#ECFEFF] text-[#0E7490]",
    tagDot: "bg-[#0E7490]",
  },
  {
    id: "ev-email-1",
    rowId: "row-5",
    colKey: "thu-3",
    category: "followup",
    timeRange: "11:00AM - 11:30AM",
    tag: "Email",
    person: "Sneha Reddy",
    subtitle: "Budget & Pricing Discussion",
    cardBg: "bg-[#E8E7FF]",
    badgeBg: "bg-[#4F46E5]",
    tagBg: "bg-[#EEF2FF] text-[#4338CA]",
    tagDot: "bg-[#4338CA]",
  },
];

function FilterIcon({ type }) {
  if (type === "list") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </svg>
    );
  }
  if (type === "meeting") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 20c0-3 2.5-5 7-5s7 2 7 5" />
        <path d="M17 11h5M19.5 8.5v5" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Calendar() {
  const [monthIdx, setMonthIdx] = useState(1); // December 2026
  const [weekOffset, setWeekOffset] = useState(0);
  const [showSevenDays, setShowSevenDays] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);

  const visibleColumns = useMemo(() => {
    const base = showSevenDays
      ? [...INITIAL_COLUMNS, ...EXTRA_WEEKEND_COLUMNS]
      : INITIAL_COLUMNS;

    if (weekOffset === 0) return base;

    const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    return base.map((col, idx) => {
      const shiftedDay = 1 + idx + weekOffset * 7;
      const clamped = ((shiftedDay - 1 + 31) % 31) + 1;
      return {
        ...col,
        label: `${dayNames[idx]} ${clamped}`,
        muted: false,
      };
    });
  }, [showSevenDays, weekOffset]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_EVENTS.filter((ev) => {
      const matchesTab =
        activeFilter === "all" || ev.category === activeFilter;
      const matchesSearch =
        !q ||
        ev.tag.toLowerCase().includes(q) ||
        (ev.person && ev.person.toLowerCase().includes(q)) ||
        (ev.subtitle && ev.subtitle.toLowerCase().includes(q)) ||
        (ev.tasks &&
          ev.tasks.some(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.owner.toLowerCase().includes(q)
          ));
      return matchesTab && matchesSearch;
    });
  }, [activeFilter, search]);

  const handleToday = () => {
    setMonthIdx(1);
    setWeekOffset(0);
  };

  return (
    <DashboardShell
      activeNav="calendar"
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="grid grid-cols-1 gap-4 font-delight">
        {/* Top Header Card */}
        <PageHeader
          title="Calendar"
          subtitle="Follow-ups, meetings, demos and tasks."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToday}
                className="h-10 rounded-lg bg-[#F8FAFC] px-4 text-[13px] font-normal text-[#0F172A] border border-[#EEF2F6] hover:bg-[#EEF6FF] transition-colors cursor-pointer"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => setShowSevenDays((prev) => !prev)}
                className={`h-10 rounded-lg px-4 text-[13px] font-normal border transition-colors cursor-pointer ${
                  showSevenDays
                    ? "border-[#00213E] bg-[#EEF6FF] text-[#00213E]"
                    : "border-[#EEF2F6] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EEF6FF]"
                }`}
              >
                Last 7 Days
              </button>

              <div className="inline-flex h-10 items-center gap-3 rounded-xl bg-[#00213E] px-2.5 text-white shadow-sm">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00C853] text-white hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>

                <span className="inline-flex items-center gap-2 text-[13px] font-normal whitespace-nowrap">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 2v4M16 2v4" />
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M3 10h18" />
                  </svg>
                  {MONTHS[monthIdx]}
                </span>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))
                  }
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00C853] text-white hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          }
        />

        {/* Filter Bar */}
        <div>
          <div className="inline-flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl border border-[#EEF2F6] bg-white p-1.5 shadow-[0px_4px_35px_0px_#D2D2D240]">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                    setActiveFilter(tab.id);
                  }}
                  style={
                    active
                      ? {
                          background:
                            "linear-gradient(269.14deg, #00213E 6.73%, #0075DA 99.07%)",
                        }
                      : undefined
                  }
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] transition-all cursor-pointer ${
                    active
                      ? "font-medium text-white shadow-sm"
                      : "bg-transparent font-normal text-[#94A3B8] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  <FilterIcon type={tab.icon} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline Calendar Grid */}
        <section className="crm-card overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Column Header Row */}
              <div
                style={{
                  gridTemplateColumns: `92px repeat(${visibleColumns.length}, minmax(0, 1fr))`,
                }}
                className="grid border-b border-[#EEF2F6]"
              >
                {/* Week Arrows Cell */}
                <div className="flex items-center justify-center gap-3 border-r border-[#EEF2F6] bg-white py-3.5">
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset((w) => w - 1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Next week"
                    onClick={() => setWeekOffset((w) => w + 1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>

                {/* Day Columns */}
                {visibleColumns.map((col) => (
                  <div
                    key={col.key}
                    className={`border-r border-[#EEF2F6] last:border-r-0 py-3.5 text-center text-[12px] font-medium tracking-wide ${
                      col.muted
                        ? "bg-[#F5F5F5] text-[#CBD5E1]"
                        : "bg-[#EFF6FF]/65 text-[#0070E0]"
                    }`}
                  >
                    {col.label}
                  </div>
                ))}
              </div>

              {/* Time Rows */}
              <div className="divide-y divide-[#F8FAFC]">
                {TIME_ROWS.map((row) => {
                  const rowEvents = filteredEvents.filter(
                    (ev) => ev.rowId === row.id
                  );

                  return (
                    <div
                      key={row.id}
                      style={{
                        gridTemplateColumns: `92px repeat(${visibleColumns.length}, minmax(0, 1fr))`,
                      }}
                      className="relative grid min-h-[126px]"
                    >
                      {/* Horizontal Colored Timeline Line */}
                      <div
                        className={`pointer-events-none absolute left-[84px] right-0 top-[26px] border-t ${row.lineColor}`}
                      />

                      {/* Left Time Pill */}
                      <div className="relative z-10 flex items-start justify-end border-r border-[#EEF2F6] bg-white pr-2 pt-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10.5px] font-medium text-white ${row.pillBg}`}
                          >
                            {row.timeLabel}
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full ring-2 ring-white ${row.dotBg}`}
                          />
                        </div>
                      </div>

                      {/* Day Cells */}
                      {visibleColumns.map((col) => {
                        const cellEvents = rowEvents.filter(
                          (ev) => ev.colKey === col.key
                        );

                        return (
                          <div
                            key={col.key}
                            className="relative z-10 border-r border-[#EEF2F6] last:border-r-0 p-2 pt-2.5"
                          >
                            {cellEvents.map((ev) => (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => setSelectedEvent(ev)}
                                className={`w-full rounded-xl p-2 text-left shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer ${ev.cardBg}`}
                              >
                                <span
                                  className={`inline-block rounded-md px-2.5 py-1 text-[10.5px] font-medium text-white ${ev.badgeBg}`}
                                >
                                  {ev.timeRange}
                                </span>

                                <div className="mt-2 rounded-lg bg-white p-2.5">
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10.5px] font-medium ${ev.tagBg}`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${ev.tagDot}`}
                                    />
                                    {ev.tag}
                                  </span>

                                  {ev.tasks ? (
                                    <div className="mt-2 space-y-2.5">
                                      {ev.tasks.map((task, idx) => (
                                        <div
                                          key={task.id}
                                          className={
                                            idx > 0
                                              ? "border-t border-[#F1F5F9] pt-2"
                                              : ""
                                          }
                                        >
                                          <p className="text-[10px] text-[#94A3B8]">
                                            {task.owner}
                                          </p>
                                          <p className="mt-0.5 text-[11px] font-normal leading-snug text-[#0F172A]">
                                            {task.title}
                                          </p>
                                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                                            <span
                                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium ${task.priorityTone}`}
                                            >
                                              {task.priority}
                                            </span>
                                            <span
                                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium ${task.statusTone}`}
                                            >
                                              {task.status}
                                            </span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="mt-2">
                                      <p className="text-[11.5px] font-medium text-[#0F172A]">
                                        {ev.person}
                                      </p>
                                      <p className="mt-0.5 text-[10.5px] text-[#94A3B8]">
                                        {ev.subtitle}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `${selectedEvent.tag} Details` : "Details"}
        footer={
          <Button variant="primary" onClick={() => setSelectedEvent(null)}>
            Close
          </Button>
        }
      >
        {selectedEvent && (
          <div className="space-y-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-medium ${selectedEvent.tagBg}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${selectedEvent.tagDot}`}
                />
                {selectedEvent.tag}
              </span>
              <span className="font-medium text-[#0F172A]">
                {selectedEvent.timeRange}
              </span>
            </div>

            {selectedEvent.tasks ? (
              <div className="space-y-2.5 pt-1">
                {selectedEvent.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] p-3"
                  >
                    <p className="text-[11px] text-[#64748B]">{task.owner}</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {task.title}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10.5px] font-medium ${task.priorityTone}`}
                      >
                        {task.priority}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10.5px] font-medium ${task.statusTone}`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] p-3">
                <p className="text-[14px] font-medium text-[#0F172A]">
                  {selectedEvent.person}
                </p>
                <p className="mt-1 text-[12.5px] text-[#64748B]">
                  {selectedEvent.subtitle}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
