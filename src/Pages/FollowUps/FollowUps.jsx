"use client";

import React, { useEffect, useMemo, useState } from "react";
import { axiosGet, axiosPatch, axiosPost, axiosPut } from "@/Axios";
import { getStoredUser, isSuperAdminUser, resolveCurrentUser } from "@/utils/authUser";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import Loader from "@/Components/common/Loader";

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
  Completed: "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]",
  Complete: "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]",
  Pending: "bg-[#FEF9C3] text-[#A16207] border border-[#FDE68A]",
  Rescheduled: "bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]",
  Cancelled: "bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]",
  InProgress: "bg-[#FEF9C3] text-[#A16207] border border-[#FDE68A]",
};

const toDateTimeLocal = (value) => {
  const d = value ? new Date(value) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const formatDisplayTime = (value) => {
  if (!value) return "Not scheduled";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Not scheduled";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const computeBucket = (statusLower, scheduledAt) => {
  if (statusLower === "completed" || statusLower === "cancelled") {
    return "completed";
  }
  if (!scheduledAt) return "upcoming";
  const d = new Date(scheduledAt);
  if (Number.isNaN(d.getTime())) return "upcoming";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  if (d < startOfToday) return "overdue";
  if (d <= endOfToday) return "todays";
  return "upcoming";
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

export default function FollowUps() {
  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);
  const [isAdmin, setIsAdmin] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedLeadFilter, setSelectedLeadFilter] = useState("all");
  const [bucket, setBucket] = useState("all");
  const [search, setSearch] = useState("");
  const [editingRow, setEditingRow] = useState(null);
  const [editForm, setEditForm] = useState({
    status: "Pending",
    type: "Call",
    scheduledAt: "",
    priority: "Medium",
    notes: "",
  });
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    leadId: "",
    type: "Call",
    scheduledAt: toDateTimeLocal(),
    priority: "Medium",
    notes: "",
  });

  useEffect(() => {
    let mounted = true;
    const cachedUser = getStoredUser();
    const cachedSuperAdmin = isSuperAdminUser(cachedUser);
    const cachedFollowUps = readPageCache("followups_list");
    const cachedLeads = readPageCache("followups_leads");
    if (cachedFollowUps || cachedLeads) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (Array.isArray(cachedFollowUps)) {
          setFollowUps(
            !cachedSuperAdmin && cachedUser?.id
              ? cachedFollowUps.filter((f) => f.assignedToId === cachedUser.id)
              : cachedFollowUps
          );
          setLoading(false);
        }
        if (Array.isArray(cachedLeads)) {
          setLeads(
            !cachedSuperAdmin && cachedUser?.id
              ? cachedLeads.filter((l) => l.assignedToId === cachedUser.id)
              : cachedLeads
          );
        }
      });
    }

    const fetchFollowUpsAndLeads = async () => {
      const user = await resolveCurrentUser();
      if (!mounted) return;
      const admin = isSuperAdminUser(user);
      const followUpParams = { limit: 100 };
      const leadParams = { limit: 100 };
      if (!admin && user?.id) {
        followUpParams.assignedToId = user.id;
        leadParams.assignedToId = user.id;
      }

      const [fuRes, leadsRes] = await Promise.allSettled([
        axiosGet("/follow-ups", followUpParams),
        axiosGet("/leads", leadParams),
      ]);
      if (!mounted) return;
      setLoading(false);
      setCurrentUser(user);
      setIsAdmin(admin);

      if (fuRes.status === "rejected" && leadsRes.status === "rejected") {
        const msg =
          leadsRes.reason?.response?.data?.message ||
          fuRes.reason?.response?.data?.message ||
          "Unable to load follow-ups. Please check your login or permissions.";
        setLoadError(msg);
        showSnackbar(msg, "error");
      } else {
        setLoadError("");
      }

      const rawFollowUps =
        fuRes.status === "fulfilled"
          ? fuRes.value?.data?.followUps ||
            fuRes.value?.data?.rows ||
            fuRes.value?.data ||
            []
          : [];

      const rawLeads =
        leadsRes.status === "fulfilled"
          ? leadsRes.value?.data?.leads ||
            leadsRes.value?.data?.rows ||
            leadsRes.value?.data ||
            []
          : [];

      const scopedLeads =
        !admin && user?.id
          ? rawLeads.filter(
              (l) => (l.assignedToId || l.assignedTo?.id) === user.id
            )
          : rawLeads;

      const mappedLeads = scopedLeads.map((l) => ({
        id: l.id,
        leadCode: l.leadCode || l.id,
        name: `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead",
        company: l.companyName || "Direct Enquiry",
        assignedToId: l.assignedToId || l.assignedTo?.id || null,
        assignedToName: l.assignedTo
          ? `${l.assignedTo.firstName || ""} ${l.assignedTo.lastName || ""}`.trim()
          : "Unassigned",
        assignedToEmail: l.assignedTo?.email || "",
      }));
      setLeads(mappedLeads);
      writePageCache("followups_leads", mappedLeads);

      const scopedFollowUps =
        !admin && user?.id
          ? rawFollowUps.filter(
              (f) =>
                (f.assignedToId || f.lead?.assignedToId) === user.id
            )
          : rawFollowUps;

      const mappedFollowUps = scopedFollowUps.map((f) => {
        const name = f.lead
          ? `${f.lead.firstName || ""} ${f.lead.lastName || ""}`.trim() || "Lead"
          : "Lead";
        const initials = name
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() || "")
          .join("");
        const statusLower = (f.status || "pending").toLowerCase();
        const assignedName = f.assignedTo
          ? `${f.assignedTo.firstName || ""} ${f.assignedTo.lastName || ""}`.trim()
          : "Unassigned";
        const updatedByUser = f.updatedBy || f.createdBy || f.assignedTo;
        const updatedByName = updatedByUser
          ? `${updatedByUser.firstName || ""} ${updatedByUser.lastName || ""}`.trim() ||
            updatedByUser.email
          : "—";
        const updatedByRole = updatedByUser?.role?.name || "";

        return {
          id: f.id,
          isLeadFallback: false,
          leadId: f.leadId,
          leadCode: f.lead?.leadCode || f.leadId,
          leadName: name,
          initials: initials || "FU",
          avatarBg: "from-[#1E293B] to-[#020617]",
          company: f.lead?.companyName || "Direct Enquiry",
          assignedToId: f.assignedToId || f.lead?.assignedToId || null,
          assignedToName: assignedName,
          assignedToEmail: f.assignedTo?.email || "",
          updatedByName,
          updatedByRole,
          updatedByEmail: updatedByUser?.email || "",
          type: cap(f.type || f.followUpType) || "Call",
          scheduledAt: f.scheduledAt || "",
          time: formatDisplayTime(f.scheduledAt),
          bucket: computeBucket(statusLower, f.scheduledAt),
          priority: cap(f.priority) || "Medium",
          status: cap(statusLower) || "Pending",
          notes: f.outcome || f.description || f.discussionNotes || "",
        };
      });

      const followUpLeadIds = new Set(mappedFollowUps.map((f) => f.leadId));
      const leadOnlyRows = mappedLeads
        .filter((l) => !followUpLeadIds.has(l.id) && (l.assignedToId || admin))
        .map((l) => {
          const initials = l.name
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() || "")
            .join("");
          return {
            id: `lead-${l.id}`,
            isLeadFallback: true,
            leadId: l.id,
            leadCode: l.leadCode,
            leadName: l.name,
            initials: initials || "LD",
            avatarBg: "from-[#334155] to-[#0F172A]",
            company: l.company,
            assignedToId: l.assignedToId,
            assignedToName: l.assignedToName,
            assignedToEmail: l.assignedToEmail,
            updatedByName: "—",
            updatedByRole: "",
            updatedByEmail: "",
            type: "Call",
            scheduledAt: "",
            time: "Not scheduled",
            bucket: "upcoming",
            priority: "Medium",
            status: "Pending",
            notes: "",
          };
        });

      const combinedFollowUps = [...mappedFollowUps, ...leadOnlyRows];
      setFollowUps(combinedFollowUps);
      writePageCache("followups_list", combinedFollowUps);
      if (mappedLeads[0]?.id) {
        setNewItem((p) => ({ ...p, leadId: p.leadId || mappedLeads[0].id }));
      }
    };

    fetchFollowUpsAndLeads();
    return () => {
      mounted = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: followUps.length,
      todays: followUps.filter((f) => f.bucket === "todays").length,
      upcoming: followUps.filter((f) => f.bucket === "upcoming").length,
      overdue: followUps.filter((f) => f.bucket === "overdue").length,
      completed: followUps.filter((f) => f.bucket === "completed").length,
    }),
    [followUps]
  );

  const leadFilterOptions = useMemo(
    () => [
      { label: "All Leads", value: "all" },
      ...leads.map((l) => ({
        label: l.name,
        value: l.id,
      })),
    ],
    [leads]
  );

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return followUps.filter(
      (f) =>
        (bucket === "all" || f.bucket === bucket) &&
        (selectedLeadFilter === "all" || f.leadId === selectedLeadFilter) &&
        (!q ||
          f.leadName.toLowerCase().includes(q) ||
          f.company.toLowerCase().includes(q) ||
          (f.assignedToName || "").toLowerCase().includes(q) ||
          (f.leadCode || f.leadId || "").toLowerCase().includes(q))
    );
  }, [followUps, bucket, selectedLeadFilter, search]);

  const openUpdateModal = (row) => {
    setEditingRow(row);
    setEditForm({
      status: row.status || "Pending",
      type: row.type || "Call",
      scheduledAt: toDateTimeLocal(row.scheduledAt),
      priority: row.priority || "Medium",
      notes: row.notes || "",
    });
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    const lead = leads.find((l) => l.id === newItem.leadId);
    if (!lead) {
      showSnackbar("Please select a lead.", "error");
      return;
    }
    const scheduledIso = newItem.scheduledAt
      ? new Date(newItem.scheduledAt).toISOString()
      : new Date().toISOString();

    setSaving(true);
    try {
      const res = await axiosPost("/follow-ups", {
        leadId: lead.id,
        assignedToId: lead.assignedToId || currentUser?.id,
        type: newItem.type.toLowerCase(),
        scheduledAt: scheduledIso,
        priority: newItem.priority.toLowerCase(),
        description: newItem.notes.trim() || undefined,
      });
      const created = res?.data;
      const initials = lead.name
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || "")
        .join("");

      const newRow = {
        id: created?.id || `FU-${Date.now()}`,
        isLeadFallback: false,
        leadId: lead.id,
        leadCode: lead.leadCode,
        leadName: lead.name,
        initials: initials || "FU",
        avatarBg: "from-[#1E293B] to-[#020617]",
        company: lead.company,
        assignedToId: lead.assignedToId || currentUser?.id || null,
        assignedToName: lead.assignedToName || "Assigned",
        assignedToEmail: lead.assignedToEmail || "",
        updatedByName:
          `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() ||
          "You",
        updatedByRole: currentUser?.role?.name || "",
        updatedByEmail: currentUser?.email || "",
        type: newItem.type,
        scheduledAt: scheduledIso,
        time: formatDisplayTime(scheduledIso),
        bucket: computeBucket("pending", scheduledIso),
        priority: newItem.priority,
        status: "Pending",
        notes: newItem.notes.trim(),
      };

      setFollowUps((prev) => [
        newRow,
        ...prev.filter((f) => !(f.isLeadFallback && f.leadId === lead.id)),
      ]);
      showSnackbar("Follow-up scheduled successfully.", "success");
      setScheduleOpen(false);
      setNewItem((p) => ({ ...p, notes: "", scheduledAt: toDateTimeLocal() }));
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to schedule follow-up.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!editingRow) return;

    const statusLower = (editForm.status || "pending").toLowerCase();
    const typeLower = (editForm.type || "call").toLowerCase();
    const priorityLower = (editForm.priority || "medium").toLowerCase();
    const scheduledIso = editForm.scheduledAt
      ? new Date(editForm.scheduledAt).toISOString()
      : editingRow.scheduledAt || new Date().toISOString();

    setSaving(true);
    try {
      let realId = editingRow.id;
      if (editingRow.isLeadFallback) {
        const res = await axiosPost("/follow-ups", {
          leadId: editingRow.leadId,
          assignedToId: editingRow.assignedToId || currentUser?.id,
          type: typeLower,
          scheduledAt: scheduledIso,
          priority: priorityLower,
          description: editForm.notes.trim() || undefined,
        });
        realId = res?.data?.id || realId;
        if (realId && statusLower === "completed") {
          await axiosPatch(`/follow-ups/${realId}/complete`, {
            outcome: editForm.notes.trim() || undefined,
          });
        } else if (realId && statusLower !== "pending") {
          await axiosPut(`/follow-ups/${realId}`, {
            status: statusLower,
            outcome: editForm.notes.trim() || undefined,
          });
        }
      } else {
        await axiosPut(`/follow-ups/${editingRow.id}`, {
          status: statusLower,
          type: typeLower,
          scheduledAt: scheduledIso,
          priority: priorityLower,
          description: editForm.notes.trim() || undefined,
          outcome: editForm.notes.trim() || undefined,
        });
      }

      const actorName =
        `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() ||
        currentUser?.email ||
        editingRow.updatedByName;
      const actorRole = currentUser?.role?.name || editingRow.updatedByRole || "";

      setFollowUps((prev) =>
        prev.map((f) =>
          f.id === editingRow.id
            ? {
                ...f,
                id: realId,
                isLeadFallback: false,
                status: editForm.status,
                type: editForm.type,
                priority: editForm.priority,
                scheduledAt: scheduledIso,
                time: formatDisplayTime(scheduledIso),
                bucket: computeBucket(statusLower, scheduledIso),
                notes: editForm.notes.trim(),
                updatedByName: actorName,
                updatedByRole: actorRole,
                updatedByEmail: currentUser?.email || f.updatedByEmail,
              }
            : f
        )
      );
      showSnackbar("Follow-up updated successfully.", "success");
      setEditingRow(null);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to update follow-up.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const tabItems = [
    { value: "all", label: "All", count: counts.all },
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
              {row.leadCode || row.leadId} - {row.company}
            </p>
          </div>
        </div>
      ),
    },
    ...(isAdmin
      ? [
          {
            key: "employee",
            header: "Updated By",
            render: (row) => {
              const displayName =
                row.updatedByName && row.updatedByName !== "—"
                  ? row.updatedByName
                  : row.assignedToName;
              const displayRole = row.updatedByRole;
              const subText = [displayRole, row.updatedByEmail || row.assignedToEmail]
                .filter(Boolean)
                .join(" • ");
              return (
                <div className="min-w-0">
                  <p className="font-delight text-[13px] font-normal text-[#0F172A] truncate">
                    {displayName}
                  </p>
                  <p className="font-delight text-[11px] text-[#94A3B8] truncate">
                    {subText || "—"}
                  </p>
                </div>
              );
            },
          },
        ]
      : []),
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
          onClick={() => openUpdateModal(row)}
          className={`inline-flex items-center justify-center rounded-md px-3 py-1 text-[11.5px] font-normal transition-opacity hover:opacity-85 cursor-pointer ${
            STATUS_STYLES[row.status] || STATUS_STYLES.Pending
          }`}
        >
          {row.status}
        </button>
      ),
    },
    {
      key: "reschedule",
      header: "Update",
      render: (row) => (
        <button
          type="button"
          onClick={() => openUpdateModal(row)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-[12px] font-normal text-[#0F172A] hover:bg-[#00213E] hover:text-white hover:border-[#00213E] transition-colors cursor-pointer"
        >
          <span>Update</span>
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
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-52">
                <Dropdown
                  variant="light"
                  value={selectedLeadFilter}
                  onChange={setSelectedLeadFilter}
                  options={leadFilterOptions}
                  placeholder="All Leads"
                />
              </div>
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
            </div>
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
        {loadError && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#DC2626]">
            {loadError}
          </div>
        )}
        <section className="rounded-[12px] border border-[#EEF2F6] bg-white shadow-[0px_4px_55px_0px_#C2C2C240] overflow-hidden">
          {loading && followUps.length === 0 ? (
            <Loader label="Loading follow-ups..." />
          ) : (
            <DataTable
              columns={columns}
              data={visibleRows}
              rowKey="id"
              showToolbar
              showPagination
            />
          )}
        </section>
      </div>

      {/* Schedule Follow-up Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => !saving && setScheduleOpen(false)}
        title="Schedule Follow-up"
        footer={
          <>
            <Button variant="soft" disabled={saving} onClick={() => setScheduleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="schedule-followup-form" variant="primary" disabled={saving || leads.length === 0}>
              {saving ? "Scheduling..." : "Schedule"}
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
            placeholder="Select a lead"
            options={
              leads.length > 0
                ? leads.map((l) => ({
                    label:
                      l.company && l.company !== "Direct Enquiry"
                        ? `${l.name} (${l.company})`
                        : l.name,
                    value: l.id,
                  }))
                : [{ label: "No leads available", value: "" }]
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              variant="light"
              label="Type"
              value={newItem.type}
              onChange={(val) => setNewItem((p) => ({ ...p, type: val }))}
              options={["Call", "Meeting", "Whatsapp", "Email", "Demo", "Other"]}
            />
            <Dropdown
              variant="light"
              label="Priority"
              value={newItem.priority}
              onChange={(val) => setNewItem((p) => ({ ...p, priority: val }))}
              options={["High", "Medium", "Low"]}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Date &amp; Time</label>
            <input
              type="datetime-local"
              required
              value={newItem.scheduledAt}
              onChange={(e) => setNewItem((p) => ({ ...p, scheduledAt: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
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

      {/* Update Follow-up Status & Date/Time Modal */}
      <Modal
        open={Boolean(editingRow)}
        onClose={() => !saving && setEditingRow(null)}
        title="Update Follow-up"
        description={editingRow ? `${editingRow.leadName} (${editingRow.company})` : ""}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="soft" disabled={saving} onClick={() => setEditingRow(null)}>
              Cancel
            </Button>
            <Button type="submit" form="update-followup-form" variant="primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </>
        }
      >
        <form id="update-followup-form" onSubmit={handleSaveUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              variant="light"
              label="Status"
              value={editForm.status}
              onChange={(val) => setEditForm((p) => ({ ...p, status: val }))}
              options={["Pending", "Rescheduled", "Completed", "Cancelled"]}
            />
            <Dropdown
              variant="light"
              label="Type"
              value={editForm.type}
              onChange={(val) => setEditForm((p) => ({ ...p, type: val }))}
              options={["Call", "Meeting", "Whatsapp", "Email", "Demo", "Other"]}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">Calling Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={editForm.scheduledAt}
                onChange={(e) => setEditForm((p) => ({ ...p, scheduledAt: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
            <Dropdown
              variant="light"
              label="Priority"
              value={editForm.priority}
              onChange={(val) => setEditForm((p) => ({ ...p, priority: val }))}
              options={["High", "Medium", "Low"]}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Notes / Outcome</label>
            <textarea
              rows={3}
              value={editForm.notes}
              onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="Call outcome or follow-up notes..."
            />
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
