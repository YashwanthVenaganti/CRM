"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { axiosGet, axiosPut } from "@/Axios";
import { getStoredUser, isSuperAdminUser, resolveCurrentUser } from "@/utils/authUser";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import Button from "@/Components/common/Button";
import Loader from "@/Components/common/Loader";
import { PIPELINE_STAGES } from "@/data/crmData";

function StageIcon({ id, active }) {
  const stroke = active ? "#0F172A" : "#60A5FA";
  switch (id) {
    case "new":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round">
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
      );
    case "assigned":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <polyline points="16 11 18 13 22 9" />
        </svg>
      );
    case "contacted":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "qualified":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="12" r="3" />
          <path d="M9 12h6" />
        </svg>
      );
    case "meeting":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="14" height="12" rx="2" />
          <path d="m16 10 6-3v10l-6-3z" />
        </svg>
      );
    case "proposal":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case "negotiation":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m17 2 4 4-4 4" />
          <path d="M3 6h18" />
          <path d="m7 22-4-4 4-4" />
          <path d="M21 18H3" />
        </svg>
      );
    default:
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
  }
}

const formatAuditTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const describeAuditLog = (log) => {
  const actor = log.user
    ? `${log.user.firstName || ""} ${log.user.lastName || ""}`.trim() ||
      log.user.email
    : "System";
  if (log.action === "lead.stage_changed") {
    const fromStage = log.oldValues?.stageName || "Previous";
    const toStage = log.newValues?.stageName || "New";
    return {
      actor,
      actorEmail: log.user?.email || "",
      summary: `Stage: ${fromStage} → ${toStage}`,
      time: formatAuditTime(log.occurredAt),
    };
  }
  if (log.action === "lead.assigned") {
    const toName = log.newValues?.assignedToName || "Employee";
    return {
      actor,
      actorEmail: log.user?.email || "",
      summary: `Assigned to ${toName}`,
      time: formatAuditTime(log.occurredAt),
    };
  }
  if (log.action === "lead.created") {
    return {
      actor,
      actorEmail: log.user?.email || "",
      summary: "Lead created",
      time: formatAuditTime(log.occurredAt),
    };
  }
  return {
    actor,
    actorEmail: log.user?.email || "",
    summary: log.action || "Updated",
    time: formatAuditTime(log.occurredAt),
  };
};

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [stages, setStages] = useState([]);
  const [pipelineId, setPipelineId] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("all");
  const [isAdmin, setIsAdmin] = useState(true);
  const [leadAuditMap, setLeadAuditMap] = useState({});
  const [historyLead, setHistoryLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStageTab, setSelectedStageTab] = useState("");
  const [showAllStages, setShowAllStages] = useState(true);
  const [draggedLeadId, setDraggedLeadId] = useState(null);

  useEffect(() => {
    let mounted = true;

    const cachedUser = getStoredUser();
    const cachedSuperAdmin = isSuperAdminUser(cachedUser);
    const cachedLeads = readPageCache("pipeline_leads");
    const cachedStages = readPageCache("pipeline_stages");
    const cachedEmployees = readPageCache("pipeline_employees");
    const cachedAudit = readPageCache("pipeline_audit");
    if (cachedLeads || cachedStages) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (Array.isArray(cachedStages) && cachedStages.length > 0) {
          setStages(cachedStages);
          setSelectedStageTab((prev) => prev || cachedStages[0].name);
        }
        if (Array.isArray(cachedLeads)) {
          const filteredCache =
            !cachedSuperAdmin && cachedUser?.id
              ? cachedLeads.filter((l) => l.assignedToId === cachedUser.id)
              : cachedLeads;
          setLeads(filteredCache);
          setLoading(false);
        }
        if (cachedSuperAdmin && Array.isArray(cachedEmployees)) {
          setEmployees(cachedEmployees);
        }
        if (cachedSuperAdmin && cachedAudit) setLeadAuditMap(cachedAudit);
      });
    }

    const fetchPipelineLeads = async () => {
      const currentUser = await resolveCurrentUser();
      if (!mounted) return;
      const admin = isSuperAdminUser(currentUser);
      try {
        const leadParams = { limit: 100 };
        if (!admin && currentUser?.id) {
          leadParams.assignedToId = currentUser.id;
        }
        const [leadsRes, pipelinesRes, usersRes, auditRes] = await Promise.all([
          axiosGet("/leads", leadParams).catch((err) => {
            const msg =
              err?.response?.data?.message ||
              "Unable to load pipeline leads. Please check your login or permissions.";
            if (mounted) {
              setLoadError(msg);
              showSnackbar(msg, "error");
            }
            return null;
          }),
          axiosGet("/pipelines").catch(() => null),
          admin ? axiosGet("/users", { limit: 100 }).catch(() => null) : Promise.resolve(null),
          admin
            ? axiosGet("/audit-logs", { entityType: "Lead", limit: 100 }).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (!mounted) return;
        setLoading(false);
        setIsAdmin(admin);

        const auditLogs = auditRes?.data;
        if (admin && Array.isArray(auditLogs)) {
          const grouped = {};
          auditLogs.forEach((log) => {
            if (!log.entityId) return;
            if (!grouped[log.entityId]) grouped[log.entityId] = [];
            grouped[log.entityId].push(describeAuditLog(log));
          });
          setLeadAuditMap(grouped);
          writePageCache("pipeline_audit", grouped);
        }

        let defaultStageName = PIPELINE_STAGES[0]?.name || "New";
        const pipelineList = pipelinesRes?.data?.pipelines || pipelinesRes?.data || [];
        if (Array.isArray(pipelineList) && pipelineList[0]?.id) {
          setPipelineId(pipelineList[0].id);
          try {
            const stagesRes = await axiosGet(`/pipeline-management/${pipelineList[0].id}/stages`);
            const fetchedStages = stagesRes?.data?.stages || stagesRes?.data;
            if (mounted && Array.isArray(fetchedStages) && fetchedStages.length > 0) {
              const mapped = fetchedStages.map((s) => ({
                id: s.key || s.id,
                backendId: s.id,
                name: s.name,
                color: s.color || "#0B63B8",
                bg: "#EEF6FF",
              }));
              defaultStageName = mapped[0].name;
              setStages(mapped);
              writePageCache("pipeline_stages", mapped);
              setSelectedStageTab((prev) => prev || mapped[0].name);
            } else if (mounted) {
              setStages(PIPELINE_STAGES);
              setSelectedStageTab((prev) => prev || defaultStageName);
            }
          } catch {
            if (mounted) {
              setStages(PIPELINE_STAGES);
              setSelectedStageTab((prev) => prev || defaultStageName);
            }
          }
        } else {
          setStages(PIPELINE_STAGES);
          setSelectedStageTab((prev) => prev || defaultStageName);
        }

        const userRows =
          usersRes?.data?.users || usersRes?.data?.rows || usersRes?.data;
        if (mounted && Array.isArray(userRows)) {
          const mappedEmps = userRows
            .filter(
              (u) =>
                u.status === "active" &&
                !u.role?.isSystemRole &&
                u.role?.name !== "Super Admin"
            )
            .map((u) => ({
              id: u.id,
              name:
                `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                u.email ||
                "Employee",
            }));
          setEmployees(mappedEmps);
          writePageCache("pipeline_employees", mappedEmps);
        }

        const rows = leadsRes?.data?.leads || leadsRes?.data?.rows || leadsRes?.data;
        if (mounted && Array.isArray(rows)) {
          const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
          const scopedRows =
            !admin && currentUser?.id
              ? rows.filter(
                  (l) => (l.assignedToId || l.assignedTo?.id) === currentUser.id
                )
              : rows;
          const mappedLeads = scopedRows.map((l) => ({
            id: l.id,
            leadCode: l.leadNumber || l.leadCode || l.id,
            name: `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead",
            company: l.organization?.name || l.companyName || "Direct Enquiry",
            phone: l.phone || l.mobile || "",
            email: l.email || "",
            budget: Number(l.budget ?? l.estimatedBudget) || 0,
            source: l.source?.name || "Website Enquiry",
            pipelineId: l.pipelineId || null,
            stageId: l.stageId || l.stage?.id || null,
            stage: l.stage?.name || defaultStageName,
            temp: cap(l.temperature) || "Warm",
            priority: cap(l.priority) || "Medium",
            assignedToId: l.assignedToId || l.assignedTo?.id || null,
            ownerName: l.assignedTo
              ? `${l.assignedTo.firstName || ""} ${l.assignedTo.lastName || ""}`.trim()
              : null,
          }));
          setLeads(mappedLeads);
          writePageCache("pipeline_leads", mappedLeads);
        }
      } catch {
        // Fallback to default stages if offline
      }
    };
    fetchPipelineLeads();
    return () => {
      mounted = false;
    };
  }, []);

  const employeeOptions = useMemo(
    () => [
      { label: "All Leads (Assigned & Unassigned)", value: "all" },
      { label: "All Assigned", value: "assigned" },
      { label: "Unassigned", value: "unassigned" },
      ...employees.map((e) => ({ label: e.name, value: e.id })),
    ],
    [employees]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const matchesEmployee =
        selectedEmployeeId === "all"
          ? true
          : selectedEmployeeId === "assigned"
          ? Boolean(l.assignedToId)
          : selectedEmployeeId === "unassigned"
          ? !l.assignedToId
          : l.assignedToId === selectedEmployeeId;
      const matchesQuery =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        (l.ownerName || "").toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q);
      return matchesEmployee && matchesQuery;
    });
  }, [leads, search, selectedEmployeeId]);

  const handleMoveStage = async (leadId, nextStageName) => {
    const lead = leads.find((l) => l.id === leadId);
    const targetStage = stages.find((s) => s.name === nextStageName);
    if (!lead || !targetStage || lead.stage === nextStageName) return;

    const previousStage = lead.stage;
    const previousStageId = lead.stageId;

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? { ...l, stage: nextStageName, stageId: targetStage.backendId || l.stageId }
          : l
      )
    );

    if (targetStage.backendId && (lead.pipelineId || pipelineId)) {
      try {
        await axiosPut(`/leads/${leadId}`, {
          pipelineId: lead.pipelineId || pipelineId,
          stageId: targetStage.backendId,
        });
        if (isAdmin) {
          const currentUser = getStoredUser();
          const actorName =
            `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() ||
            currentUser?.email ||
            "Admin";
          const entry = {
            actor: actorName,
            actorEmail: currentUser?.email || "",
            summary: `Stage: ${previousStage} → ${nextStageName}`,
            time: formatAuditTime(new Date().toISOString()),
          };
          setLeadAuditMap((prev) => ({
            ...prev,
            [leadId]: [entry, ...(prev[leadId] || [])],
          }));
        }
        showSnackbar(`${lead.name} moved to ${nextStageName}.`, "success");
      } catch (err) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === leadId
              ? { ...l, stage: previousStage, stageId: previousStageId }
              : l
          )
        );
        showSnackbar(
          err.response?.data?.message || "Failed to move lead stage.",
          "error"
        );
      }
    } else {
      showSnackbar(`${lead.name} moved to ${nextStageName}.`, "success");
    }
  };

  const handleStageTabClick = (stageName) => {
    if (selectedStageTab === stageName && !showAllStages) {
      setShowAllStages(true);
    } else {
      setSelectedStageTab(stageName);
      setShowAllStages(false);
    }
  };

  const visibleStages = showAllStages
    ? stages
    : stages.filter((s) => s.name === selectedStageTab);

  return (
    <DashboardShell activeNav="pipeline" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Sales Pipelines"
          subtitle="Drag a card to another stage, or use the Move menu on a card"
          actions={
            isAdmin ? (
              <div className="w-52">
                <Dropdown
                  variant="light"
                  value={selectedEmployeeId}
                  onChange={setSelectedEmployeeId}
                  options={employeeOptions}
                  placeholder="All Employees"
                />
              </div>
            ) : null
          }
        />

       
        <section
          onWheel={(e) => {
            if (e.deltaY !== 0) {
              e.currentTarget.scrollLeft += e.deltaY;
            }
          }}
          className="flex items-center gap-1.5 overflow-x-auto scroll-smooth rounded-xl p-1.5 shadow-[0px_4px_20px_rgba(0,33,62,0.12)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{
            background: "linear-gradient(90deg, #0077E6 0%, #00213E 100%)",
          }}
        >
          {stages.map((stage) => {
            const active = selectedStageTab === stage.name;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.scrollIntoView({
                    behavior: "smooth",
                    inline: "center",
                    block: "nearest",
                  });
                  handleStageTabClick(stage.name);
                }}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 font-delight text-[13px] transition-all cursor-pointer ${
                  active
                    ? "bg-white font-medium text-[#0F172A] shadow-sm"
                    : "bg-transparent font-normal text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <StageIcon id={stage.id} active={active} />
                <span className="whitespace-nowrap">{stage.name}</span>
              </button>
            );
          })}
        </section>

        {/* Stage Columns Grid */}
        {loadError && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#DC2626]">
            {loadError}
          </div>
        )}
        {loading && stages.length === 0 ? (
          <div className="crm-card">
            <Loader label="Loading sales pipeline..." />
          </div>
        ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {visibleStages.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage.name);
            const stageValue = stageLeads.reduce((sum, l) => sum + (l.budget || 0), 0);

            return (
              <div
                key={stage.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedLeadId) {
                    handleMoveStage(draggedLeadId, stage.name);
                    setDraggedLeadId(null);
                  }
                }}
                className="flex flex-col rounded-[12px] border border-[#EEF2F6] bg-[#F9F9F9] p-4 shadow-[0px_4px_35px_0px_#D2D2D240]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between gap-2 pb-3.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14.5px] font-medium text-[#0F172A]">
                      {stage.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-medium text-[#059669]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                      {String(stageLeads.length).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[13.5px] font-normal text-[#0F172A]">
                    ₹{stageValue.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  {stageLeads.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#E2E8F0] p-6 text-center text-[12.5px] text-[#94A3B8]">
                      Drop a lead here or use Move menu
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedLeadId(lead.id)}
                        onDragEnd={() => setDraggedLeadId(null)}
                        className="rounded-xl border border-[#EEF2F6] bg-white p-4 shadow-[0px_2px_12px_rgba(15,23,42,0.03)] hover:border-[#CBD5E1] transition-colors cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#E0F2FE] px-2.5 py-1 text-[11px] font-normal text-[#0369A1]">
                            {lead.ownerName || "Unassigned"}
                          </span>
                          <span
                            className={`rounded-md px-2.5 py-1 text-[11px] font-normal ${
                              lead.temp === "Hot"
                                ? "bg-[#FEE2E2] text-[#DC2626]"
                                : lead.temp === "Warm"
                                ? "bg-[#FEF3C7] text-[#B45309]"
                                : "bg-[#EEF6FF] text-[#0B63B8]"
                            }`}
                          >
                            {lead.temp}
                          </span>
                        </div>

                        <div className="mt-3">
                          <Link
                            href={`/all-leads/${lead.id}`}
                            className="block text-[15px] font-medium text-[#0F172A] hover:text-[#0B63B8] hover:underline"
                          >
                            {lead.name}
                          </Link>
                          <p className="mt-0.5 text-[12px] text-[#94A3B8]">
                            {lead.company}
                          </p>
                        </div>

                        <p className="mt-3 text-[20px] font-semibold text-[#00213E]">
                          ₹{Number(lead.budget).toLocaleString("en-IN")}
                        </p>

                        <div className="mt-3">
                          <Dropdown
                            variant="light"
                            align="left"
                            value={lead.stage}
                            onChange={(val) => handleMoveStage(lead.id, val)}
                            options={stages.map((s) => s.name)}
                            buttonClassName="h-9 rounded-lg px-3 text-[13px] hover:bg-white"
                            buttonStyle={{ border: "0.3px solid #31A1FF" }}
                            menuClassName="border-[0.3px] border-[#31A1FF]"
                          />
                        </div>

                        {isAdmin && (
                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5 text-[11.5px] text-[#64748B]">
                            <div className="min-w-0 truncate">
                              {leadAuditMap[lead.id]?.[0] ? (
                                <span title={`${leadAuditMap[lead.id][0].summary} by ${leadAuditMap[lead.id][0].actor}`}>
                                  {leadAuditMap[lead.id][0].actor} • {leadAuditMap[lead.id][0].time}
                                </span>
                              ) : (
                                <span>No activity logged yet</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setHistoryLead(lead)}
                              className="shrink-0 font-medium text-[#0B63B8] hover:underline cursor-pointer"
                            >
                              History
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
        )}
      </div>

      {/* Super Admin / Admin Lead Change History Modal */}
      <Modal
        open={Boolean(historyLead)}
        onClose={() => setHistoryLead(null)}
        title="Lead Change History"
        description={
          historyLead
            ? `${historyLead.name} (${historyLead.company}) • Owner: ${historyLead.ownerName || "Unassigned"}`
            : ""
        }
        maxWidthClass="max-w-md"
        footer={
          <Button variant="soft" onClick={() => setHistoryLead(null)}>
            Close
          </Button>
        }
      >
        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {!historyLead || !(leadAuditMap[historyLead.id]?.length > 0) ? (
            <p className="py-4 text-center text-[13px] text-[#64748B]">
              No changes recorded for this lead yet.
            </p>
          ) : (
            leadAuditMap[historyLead.id].map((item, idx) => (
              <div
                key={`${item.time}-${idx}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#0F172A]">
                    {item.summary}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#64748B] truncate">
                    By {item.actor}
                    {item.actorEmail ? ` (${item.actorEmail})` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-[11.5px] text-[#94A3B8]">
                  {item.time}
                </span>
              </div>
            ))
          )}
        </div>
      </Modal>
    </DashboardShell>
  );
}
