"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { axiosGet } from "@/Axios";
import { isAdminUser, resolveCurrentUser } from "@/utils/authUser";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";

const FILTER_TABS = [
  { id: "all", label: "View All", icon: "list" },
  { id: "followup", label: "Follow up/Meeting", icon: "meeting" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
];

const ROW_THEMES = [
  {
    pillBg: "bg-[#0070E0]",
    dotBg: "bg-[#0070E0]",
    lineColor: "border-[#0070E0]/55",
  },
  {
    pillBg: "bg-[#D97706]",
    dotBg: "bg-[#D97706]",
    lineColor: "border-[#D97706]/55",
  },
  {
    pillBg: "bg-[#059669]",
    dotBg: "bg-[#059669]",
    lineColor: "border-[#059669]/55",
  },
  {
    pillBg: "bg-[#0891B2]",
    dotBg: "bg-[#0891B2]",
    lineColor: "border-[#0891B2]/55",
  },
  {
    pillBg: "bg-[#4F46E5]",
    dotBg: "bg-[#4F46E5]",
    lineColor: "border-[#4F46E5]/55",
  },
];

const formatHourLabel = (hour) => {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00${period}`;
};

const TIME_ROWS = Array.from({ length: 24 }, (_, hour) => {
  const theme = ROW_THEMES[hour % ROW_THEMES.length];
  return {
    id: `hour-${hour}`,
    hour,
    timeLabel: formatHourLabel(hour),
    ...theme,
  };
});

const FOLLOWUP_STYLES = {
  Call: {
    cardBg: "bg-[#E3F1FF]",
    badgeBg: "bg-[#0070E0]",
    tagBg: "bg-[#EFF6FF] text-[#1D4ED8]",
    tagDot: "bg-[#1D4ED8]",
  },
  Meeting: {
    cardBg: "bg-[#FCEBD9]",
    badgeBg: "bg-[#D97706]",
    tagBg: "bg-[#FFF7ED] text-[#C2410C]",
    tagDot: "bg-[#C2410C]",
  },
  Whatsapp: {
    cardBg: "bg-[#E0F7FA]",
    badgeBg: "bg-[#0891B2]",
    tagBg: "bg-[#ECFEFF] text-[#0E7490]",
    tagDot: "bg-[#0E7490]",
  },
  Email: {
    cardBg: "bg-[#E8E7FF]",
    badgeBg: "bg-[#4F46E5]",
    tagBg: "bg-[#EEF2FF] text-[#4338CA]",
    tagDot: "bg-[#4338CA]",
  },
  Demo: {
    cardBg: "bg-[#E2F8D9]",
    badgeBg: "bg-[#16A34A]",
    tagBg: "bg-[#ECFDF5] text-[#15803D]",
    tagDot: "bg-[#15803D]",
  },
};

const toLocalDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatTimeShort = (date) => {
  const hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${mins}${period}`;
};

const getMondayOfWeek = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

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
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [showSevenDays, setShowSevenDays] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });
  const closeTimerRef = useRef(null);
  const [events, setEvents] = useState([]);

  const openHoverPopup = (ev, targetEl) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (targetEl && typeof window !== "undefined") {
      const rect = targetEl.getBoundingClientRect();
      const popupWidth = 288;
      const left = Math.min(
        Math.max(12, rect.left),
        window.innerWidth - popupWidth - 12
      );
      const top =
        rect.bottom + 210 > window.innerHeight
          ? Math.max(12, rect.top - 190)
          : rect.bottom + 6;
      setPopupPos({ top, left });
    }
    setSelectedEvent(ev);
  };

  const scheduleClosePopup = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setSelectedEvent(null);
    }, 120);
  };

  const cancelClosePopup = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchCalendarEvents = async () => {
      const user = await resolveCurrentUser();
      if (!mounted) return;
      const admin = isAdminUser(user);
      const params = { limit: 100 };
      if (!admin && user?.id) {
        params.assignedToId = user.id;
      }

      const [fuRes, tasksRes] = await Promise.allSettled([
        axiosGet("/follow-ups", params),
        axiosGet("/tasks", params),
      ]);
      if (!mounted) return;

      const followUpRows =
        fuRes.status === "fulfilled"
          ? fuRes.value?.data?.followUps ||
            fuRes.value?.data?.rows ||
            fuRes.value?.data ||
            []
          : [];

      const taskRows =
        tasksRes.status === "fulfilled"
          ? tasksRes.value?.data?.tasks ||
            tasksRes.value?.data?.rows ||
            tasksRes.value?.data ||
            []
          : [];

      const scopedFollowUps =
        !admin && user?.id
          ? followUpRows.filter(
              (f) => (f.assignedToId || f.lead?.assignedToId) === user.id
            )
          : followUpRows;

      const mappedFollowUps = scopedFollowUps
        .filter((f) => f.scheduledAt)
        .map((f) => {
          const d = new Date(f.scheduledAt);
          const endD = new Date(d.getTime() + 30 * 60 * 1000);
          const tag = cap(f.type || f.followUpType) || "Call";
          const style = FOLLOWUP_STYLES[tag] || FOLLOWUP_STYLES.Call;
          const person = f.lead
            ? `${f.lead.firstName || ""} ${f.lead.lastName || ""}`.trim() || "Lead"
            : "Lead";
          const assignedName = f.assignedTo
            ? `${f.assignedTo.firstName || ""} ${f.assignedTo.lastName || ""}`.trim()
            : "";

          return {
            id: `fu-${f.id}`,
            rowId: `hour-${d.getHours()}`,
            colKey: toLocalDateKey(d),
            category: "followup",
            timeRange: `${formatTimeShort(d)} - ${formatTimeShort(endD)}`,
            tag,
            person,
            subtitle:
              f.outcome ||
              f.description ||
              (assignedName ? `Assigned: ${assignedName}` : f.lead?.companyName || "Follow-up"),
            status: cap(f.status) || "Pending",
            ...style,
          };
        });

      const scopedTasks =
        !admin && user?.id
          ? taskRows.filter((t) => t.assignedToId === user.id)
          : taskRows;

      const taskGroups = new Map();
      scopedTasks
        .filter((t) => t.dueAt)
        .forEach((t) => {
          const d = new Date(t.dueAt);
          const colKey = toLocalDateKey(d);
          const rowId = `hour-${d.getHours()}`;
          const groupKey = `${colKey}__${rowId}`;
          const owner = t.assignedTo
            ? `${t.assignedTo.firstName || ""} ${t.assignedTo.lastName || ""}`.trim()
            : "Unassigned";
          const priority = cap(t.priority) || "Medium";
          const status = t.status === "completed" ? "Completed" : "In-Progress";
          const item = {
            id: t.id,
            owner,
            title: t.title,
            priority,
            priorityTone:
              priority === "High" || priority === "Urgent"
                ? "bg-[#FEE2E2] text-[#DC2626]"
                : "bg-[#F1F5F9] text-[#64748B]",
            status,
            statusTone:
              status === "Completed"
                ? "bg-[#DCFCE7] text-[#15803D]"
                : "bg-[#FEF3C7] text-[#B45309]",
          };

          if (!taskGroups.has(groupKey)) {
            taskGroups.set(groupKey, {
              id: `tasks-${groupKey}`,
              rowId,
              colKey,
              category: "tasks",
              timeRange: formatTimeShort(d),
              tag: "Tasks",
              cardBg: "bg-[#E2F8D9]",
              badgeBg: "bg-[#16A34A]",
              tagBg: "bg-[#ECFDF5] text-[#15803D]",
              tagDot: "bg-[#15803D]",
              tasks: [item],
            });
          } else {
            taskGroups.get(groupKey).tasks.push(item);
          }
        });

      setEvents([...mappedFollowUps, ...Array.from(taskGroups.values())]);
    };

    fetchCalendarEvents();
    return () => {
      mounted = false;
    };
  }, []);

  const visibleColumns = useMemo(() => {
    const monday = getMondayOfWeek(anchorDate);
    const activeMonth = anchorDate.getMonth();
    const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const count = showSevenDays ? 7 : 5;

    return Array.from({ length: count }, (_, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      return {
        key: toLocalDateKey(d),
        label: `${dayNames[idx]} ${d.getDate()}`,
        muted: d.getMonth() !== activeMonth,
      };
    });
  }, [anchorDate, showSevenDays]);

  const monthLabel = useMemo(
    () =>
      anchorDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    [anchorDate]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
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
  }, [events, activeFilter, search]);

  const handleToday = () => {
    setAnchorDate(new Date());
  };

  const shiftMonth = (delta) => {
    setAnchorDate((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + delta);
      return next;
    });
  };

  const shiftWeek = (delta) => {
    setAnchorDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + delta * 7);
      return next;
    });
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
                  onClick={() => shiftMonth(-1)}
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
                  {monthLabel}
                </span>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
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
                    onClick={() => shiftWeek(-1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Next week"
                    onClick={() => shiftWeek(1)}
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
                              <div
                                key={ev.id}
                                onMouseEnter={(e) => openHoverPopup(ev, e.currentTarget)}
                                onMouseLeave={scheduleClosePopup}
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
                              </div>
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

      {/* Hover Event Details Popup */}
      {selectedEvent && (
        <div
          onMouseEnter={cancelClosePopup}
          onMouseLeave={scheduleClosePopup}
          style={{ top: popupPos.top, left: popupPos.left }}
          className="fixed z-50 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0px_16px_40px_rgba(15,23,42,0.16)] font-delight"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${selectedEvent.tagBg}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${selectedEvent.tagDot}`}
              />
              {selectedEvent.tag}
            </span>
            <span className="text-[11.5px] font-medium text-[#0F172A]">
              {selectedEvent.timeRange}
            </span>
          </div>

          {selectedEvent.tasks ? (
            <div className="max-h-52 space-y-2 overflow-y-auto pr-0.5">
              {selectedEvent.tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] p-2.5"
                >
                  <p className="text-[10.5px] text-[#64748B]">{task.owner}</p>
                  <p className="mt-0.5 text-[12px] font-medium text-[#0F172A]">
                    {task.title}
                  </p>
                  <div className="mt-1.5 flex gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${task.priorityTone}`}
                    >
                      {task.priority}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${task.statusTone}`}
                    >
                      {task.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-[#EEF2F6] bg-[#F8FAFC] p-3">
              <p className="text-[13.5px] font-medium text-[#0F172A]">
                {selectedEvent.person}
              </p>
              <p className="mt-1 text-[12px] text-[#64748B]">
                {selectedEvent.subtitle}
              </p>
              {selectedEvent.status && (
                <p className="mt-1.5 text-[11px] font-medium text-[#0B63B8]">
                  Status: {selectedEvent.status}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
