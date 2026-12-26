"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import { INITIAL_LEADS } from "@/data/crmData";

const INITIAL_FOLLOWUP_ROWS = [
  {
    id: "FU-401",
    leadId: "LD-1003",
    leadName: "Imran Khan",
    initials: "IK",
    avatarBg: "from-[#1E293B] to-[#020617]",
    company: "Khan Diagnostics",
    type: "Meeting",
    time: "23 Dec at 10:00 AM",
    bucket: "upcoming",
    priority: "Immediate",
    status: "Complete",
    notes: "Review Proposal #QT-204 terms and timeline.",
  },
  {
    id: "FU-402",
    leadId: "LD-1002",
    leadName: "Pooja Desai",
    initials: "PD",
    avatarBg: "from-[#475569] to-[#1E293B]",
    company: "BrightPath Academy",
    type: "Whatsapp",
    time: "17 Dec at 04:00 PM",
    bucket: "upcoming",
    priority: "Low",
    status: "Complete",
    notes: "Shared updated brochure and pricing.",
  },
  {
    id: "FU-403",
    leadId: "LD-1001",
    leadName: "Sneha Reddy",
    initials: "SR",
    avatarBg: "from-[#334155] to-[#0F172A]",
    company: "Verma Constructions",
    type: "Email",
    time: "12 Dec at 04:00 PM",
    bucket: "upcoming",
    priority: "Medium",
    status: "InProgress",
    notes: "Confirm requirements for 35 seats.",
  },
  {
    id: "FU-404",
    leadId: "LD-1003",
    leadName: "Imran Khan",
    initials: "IK",
    avatarBg: "from-[#1E293B] to-[#020617]",
    company: "Khan Diagnostics",
    type: "Call",
    time: "12 Dec at 04:00 PM",
    bucket: "upcoming",
    priority: "High",
    status: "Complete",
    notes: "Initial discovery call completed.",
  },
  {
    id: "FU-405",
    leadId: "LD-1002",
    leadName: "Pooja Desai",
    initials: "PD",
    avatarBg: "from-[#475569] to-[#1E293B]",
    company: "BrightPath Academy",
    type: "Whatsapp",
    time: "02 Dec at 04:00 PM",
    bucket: "upcoming",
    priority: "Low",
    status: "InProgress",
    notes: "Follow up on demo feedback.",
  },
  {
    id: "FU-406",
    leadId: "LD-1007",
    leadName: "Sanjay Patel",
    initials: "SP",
    avatarBg: "from-[#334155] to-[#020617]",
    company: "Patel Motors",
    type: "Call",
    time: "20 Dec at 05:00 PM",
    bucket: "overdue",
    priority: "High",
    status: "InProgress",
    notes: "Send revised pricing brochure.",
  },
  {
    id: "FU-407",
    leadId: "LD-1008",
    leadName: "Neha Kulkarni",
    initials: "NK",
    avatarBg: "from-[#0F172A] to-[#334155]",
    company: "Kulkarni Foods",
    type: "Email",
    time: "18 Dec at 11:30 AM",
    bucket: "completed",
    priority: "Medium",
    status: "Complete",
    notes: "Signed annual retainer contract.",
  },
];

const TYPE_STYLES = {
  Meeting: "bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]",
  Whatsapp: "bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]",
  Email: "bg-[#FEF9C3] text-[#A16207] border border-[#FDE68A]",
  Call: "bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4]",
  Demo: "bg-[#EEF6FF] text-[#0B63B8] border border-[#BFDBFE]",
};

const PRIORITY_STYLES = {
  Immediate: "bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]",
  High: "bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA]",
  Medium: "bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]",
  Low: "bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]",
};

const STATUS_STYLES = {
  Complete: "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]",
  InProgress: "bg-[#FEF9C3] text-[#A16207] border border-[#FDE68A]",
};

export default function FollowUps() {
  const [followUps, setFollowUps] = useState(INITIAL_FOLLOWUP_ROWS);
  const [bucket, setBucket] = useState("upcoming");
  const [search, setSearch] = useState("");
  const [rescheduling, setRescheduling] = useState(null);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const [newItem, setNewItem] = useState({
    leadId: INITIAL_LEADS[0].id,
    type: "Meeting",
    time: "25 Dec at 11:00 AM",
    priority: "Medium",
    notes: "",
  });

  const counts = useMemo(
    () => ({
      todays: followUps.filter((f) => f.bucket === "todays").length,
      upcoming: followUps.filter((f) => f.bucket === "upcoming").length,
      overdue: followUps.filter((f) => f.bucket === "overdue").length,
      completed: followUps.filter((f) => f.bucket === "completed").length,
    }),
    [followUps]
  );

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return followUps.filter(
      (f) =>
        f.bucket === bucket &&
        (!q ||
          f.leadName.toLowerCase().includes(q) ||
          f.company.toLowerCase().includes(q) ||
          f.leadId.toLowerCase().includes(q))
    );
  }, [followUps, bucket, search]);

  const handleSchedule = (e) => {
    e.preventDefault();
    const lead = INITIAL_LEADS.find((l) => l.id === newItem.leadId) || INITIAL_LEADS[0];
    setFollowUps((prev) => [
      {
        id: `FU-${410 + prev.length}`,
        leadId: lead.id,
        leadName: lead.name,
        initials: lead.initials,
        avatarBg: lead.avatarBg,
        company: lead.company,
        type: newItem.type,
        time: newItem.time || "25 Dec at 11:00 AM",
        bucket: "upcoming",
        priority: newItem.priority,
        status: "InProgress",
        notes: newItem.notes || "Scheduled follow-up.",
      },
      ...prev,
    ]);
    setScheduleOpen(false);
    setNewItem((p) => ({ ...p, notes: "" }));
  };

  const handleSaveReschedule = (e) => {
    e.preventDefault();
    if (!rescheduling || !rescheduleTime.trim()) return;
    setFollowUps((prev) =>
      prev.map((f) =>
        f.id === rescheduling.id ? { ...f, time: rescheduleTime.trim() } : f
      )
    );
    setRescheduling(null);
    setRescheduleTime("");
  };

  const toggleRowStatus = (id) => {
    setFollowUps((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, status: f.status === "Complete" ? "InProgress" : "Complete" }
          : f
      )
    );
  };

  const tabItems = [
    { value: "todays", label: "Todays", count: counts.todays },
    { value: "upcoming", label: "Upcoming", count: counts.upcoming },
    { value: "overdue", label: "Overdue", count: counts.overdue },
    { value: "completed", label: "Completed", count: counts.completed },
  ];

  const columns = [
    {
      key: "lead",
      header: "Lead",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${row.avatarBg} text-[11px] font-semibold text-white`}
          >
            {row.initials}
          </span>
          <div className="min-w-0">
            <p className="font-delight text-[14px] font-normal leading-snug text-[#0F172A]">
              {row.leadName}
            </p>
            <p className="font-delight text-[11px] font-normal leading-snug text-[#B8C0CC]">
              {row.leadId} - {row.company}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <span
          className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-[11.5px] font-normal ${
            TYPE_STYLES[row.type] || TYPE_STYLES.Call
          }`}
        >
          {row.type}
        </span>
      ),
    },
    {
      key: "time",
      header: "Time",
      render: (row) => (
        <span className="inline-flex items-center rounded-md bg-[#F3F4F6] px-3 py-1.5 text-[12px] font-normal text-[#0F172A] whitespace-nowrap">
          {row.time}
        </span>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <span
          className={`inline-flex items-center justify-center rounded-md px-3 py-1 text-[11.5px] font-normal ${
            PRIORITY_STYLES[row.priority] || PRIORITY_STYLES.Low
          }`}
        >
          {row.priority}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleRowStatus(row.id)}
          className={`inline-flex items-center justify-center rounded-md px-3 py-1 text-[11.5px] font-normal transition-opacity hover:opacity-85 cursor-pointer ${
            STATUS_STYLES[row.status] || STATUS_STYLES.InProgress
          }`}
        >
          {row.status}
        </button>
      ),
    },
    {
      key: "reschedule",
      header: "Reschedule",
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            setRescheduling(row);
            setRescheduleTime(row.time);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-[12px] font-normal text-[#0F172A] hover:bg-[#00213E] hover:text-white hover:border-[#00213E] transition-colors cursor-pointer"
        >
          <span>Reschedule</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="follow-ups" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Follow Ups"
          subtitle="Overdue follow-ups are detected automatically."
          className="shadow-[0px_4px_55px_0px_#C2C2C240]"
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={() => setScheduleOpen(true)}
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              }
            >
              Schedule Follow-up
            </Button>
          }
        />

        {/* Gradient Tabs Bar */}
        <section
          className="flex h-[60px] items-center gap-2 overflow-x-auto rounded-xl px-2.5 shadow-[0px_4px_55px_0px_#C2C2C240] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{
            background: "linear-gradient(90deg, #0057A4 0%, #00213E 100%)",
          }}
        >
          {tabItems.map((tab) => {
            const active = bucket === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setBucket(tab.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-delight text-[13px] transition-all cursor-pointer ${
                  active
                    ? "bg-white font-medium text-[#0F172A] shadow-sm"
                    : "bg-transparent font-normal text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                {active ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#D1FAE5] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#059669]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    {String(tab.count).padStart(2, "0")}
                  </span>
                ) : (
                  <span className="inline-flex min-w-[18px] items-center justify-center rounded bg-[#0B63B8] px-1.5 py-0.5 text-[10.5px] font-semibold text-white/90">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Follow Ups Table Card */}
        <section className="rounded-[12px] border border-[#EEF2F6] bg-white shadow-[0px_4px_55px_0px_#C2C2C240] overflow-hidden">
          <DataTable
            columns={columns}
            data={visibleRows}
            rowKey="id"
            showToolbar
            showPagination
          />
        </section>
      </div>

      {/* Schedule Follow-up Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Follow-up"
        footer={
          <>
            <Button variant="soft" onClick={() => setScheduleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="schedule-followup-form" variant="primary">
              Schedule
            </Button>
          </>
        }
      >
        <form id="schedule-followup-form" onSubmit={handleSchedule} className="space-y-4">
          <Dropdown
            variant="light"
            label="Select Lead"
            value={newItem.leadId}
            onChange={(val) => setNewItem((p) => ({ ...p, leadId: val }))}
            options={INITIAL_LEADS.map((l) => ({
              label: `${l.name} (${l.company})`,
              value: l.id,
            }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              variant="light"
              label="Type"
              value={newItem.type}
              onChange={(val) => setNewItem((p) => ({ ...p, type: val }))}
              options={["Meeting", "Whatsapp", "Email", "Call", "Demo"]}
            />
            <Dropdown
              variant="light"
              label="Priority"
              value={newItem.priority}
              onChange={(val) => setNewItem((p) => ({ ...p, priority: val }))}
              options={["Immediate", "High", "Medium", "Low"]}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Time</label>
            <input
              value={newItem.time}
              onChange={(e) => setNewItem((p) => ({ ...p, time: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Notes</label>
            <textarea
              rows={3}
              value={newItem.notes}
              onChange={(e) => setNewItem((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="Agenda or talking points..."
            />
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(rescheduling)}
        onClose={() => setRescheduling(null)}
        title="Reschedule Follow-up"
        description={rescheduling ? `${rescheduling.leadName} (${rescheduling.company})` : ""}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="soft" onClick={() => setRescheduling(null)}>
              Cancel
            </Button>
            <Button type="submit" form="reschedule-form" variant="primary">
              Save Time
            </Button>
          </>
        }
      >
        <form id="reschedule-form" onSubmit={handleSaveReschedule} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">New Date &amp; Time</label>
            <input
              required
              value={rescheduleTime}
              onChange={(e) => setRescheduleTime(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="e.g. 26 Dec at 03:00 PM"
            />
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
