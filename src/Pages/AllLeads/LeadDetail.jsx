"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { axiosGet, axiosPatch, axiosPost, axiosPut } from "@/Axios";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import Tabs from "@/Components/common/Tabs";
import { INITIAL_DEALS, INITIAL_LEADS, PIPELINE_STAGES } from "@/data/crmData";

export default function LeadDetail({ leadId }) {
  const found = INITIAL_LEADS.find((l) => l.id === leadId) || INITIAL_LEADS[0];
  const [leadData, setLeadData] = useState({
    ...found,
    id: leadId || found.id,
  });
  const [employees, setEmployees] = useState([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignOwnerId, setAssignOwnerId] = useState("");
  const [assignSearch, setAssignSearch] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [stage, setStage] = useState(found.stage);
  const [temperature, setTemperature] = useState(found.temp);
  const [priority, setPriority] = useState(found.priority);
  const [pipelineId, setPipelineId] = useState(null);
  const [stages, setStages] = useState([]);
  const [savingInfo, setSavingInfo] = useState(false);
  const [activeTab, setActiveTab] = useState("timeline");
  const [outcome, setOutcome] = useState("Interested");
  const [noteInput, setNoteInput] = useState("");
  const [loggingNote, setLoggingNote] = useState(false);
  const [timeline, setTimeline] = useState([]);
  const [relatedFollowUps, setRelatedFollowUps] = useState([]);
  const [relatedDeals, setRelatedDeals] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchEmployees = async () => {
      try {
        const res = await axiosGet("/users", { limit: 100 });
        const rows = res?.data?.users || res?.data?.rows || res?.data;
        if (mounted && Array.isArray(rows)) {
          setEmployees(
            rows
              .filter(
                (u) =>
                  u.status === "active" &&
                  !u.role?.isSystemRole &&
                  u.role?.name !== "Super Admin"
              )
              .map((u) => {
                const name =
                  `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                  u.email ||
                  "Employee";
                const initials = name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return {
                  id: u.id,
                  name,
                  initials,
                  email: u.email || "",
                  role: u.role?.name || u.designation || "Employee",
                  team: u.team?.name || u.department?.name || "",
                };
              })
          );
        }
      } catch {
        // Keep empty list when unauthenticated
      }
    };
    fetchEmployees();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!leadId || !leadId.includes("-")) return;
    let mounted = true;
    const fetchLead = async () => {
      try {
        const [res, actRes, pipelinesRes, followUpsRes, dealsRes] = await Promise.all([
          axiosGet(`/leads/${leadId}`),
          axiosGet(`/leads/${leadId}/activities`).catch(() => null),
          axiosGet("/pipelines").catch(() => null),
          axiosGet("/follow-ups", { leadId, limit: 100 }).catch(() => null),
          axiosGet("/deals", { leadId, limit: 100 }).catch(() => null),
        ]);
        const pipelineList =
          pipelinesRes?.data?.pipelines || pipelinesRes?.data || [];
        if (mounted && Array.isArray(pipelineList) && pipelineList[0]?.id) {
          setPipelineId(pipelineList[0].id);
          try {
            const stagesRes = await axiosGet(
              `/pipeline-management/${pipelineList[0].id}/stages`
            );
            const fetchedStages = stagesRes?.data?.stages || stagesRes?.data;
            if (mounted && Array.isArray(fetchedStages) && fetchedStages.length > 0) {
              setStages(
                fetchedStages.map((s) => ({
                  id: s.id,
                  name: s.name,
                }))
              );
            }
          } catch {
            // Keep default stages
          }
        }
        if (mounted && res?.data) {
          const l = res.data;
          const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
          const fullName =
            `${l.firstName || ""} ${l.lastName || ""}`.trim() || found.name;
          const initials =
            `${l.firstName?.[0] || "L"}${l.lastName?.[0] || ""}`.toUpperCase();
          const ownerName = l.assignedTo
            ? `${l.assignedTo.firstName || ""} ${l.assignedTo.lastName || ""}`.trim()
            : null;
          const nextStage = l.stage?.name || "New";
          const nextTemp = cap(l.temperature) || "Warm";
          const nextPriority = cap(l.priority) || "Medium";

          setLeadData({
            ...found,
            id: l.id,
            leadCode: l.leadNumber || l.leadCode || l.id,
            name: fullName,
            initials,
            company: l.organization?.name || l.companyName || "Direct Enquiry",
            phone: l.phone || l.mobile || "",
            email: l.email || "",
            city: l.city || "",
            product: l.productInterest || found.product,
            budget: Number(l.budget ?? l.estimatedBudget) || 0,
            source: l.source?.name || "Website Enquiry",
            pipelineId: l.pipelineId || null,
            stage: nextStage,
            temp: nextTemp,
            priority: nextPriority,
            assignedToId: l.assignedToId || l.assignedTo?.id || null,
            ownerName,
            notes: l.requirement || l.requirementDescription || "",
          });
          if (l.pipelineId) setPipelineId(l.pipelineId);
          setStage(nextStage);
          setTemperature(nextTemp);
          setPriority(nextPriority);
        }

        const actRows = actRes?.data;
        if (mounted && Array.isArray(actRows)) {
          setTimeline(
            actRows.map((a) => ({
              id: a.id,
              title: a.title,
              detail: a.description || "",
              time: a.occurredAt
                ? new Date(a.occurredAt).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "",
              by: a.user
                ? `${a.user.firstName || ""} ${a.user.lastName || ""}`.trim() ||
                  a.user.email
                : "System",
            }))
          );
        }

        const fuRows =
          followUpsRes?.data?.followUps ||
          followUpsRes?.data?.rows ||
          followUpsRes?.data;
        if (mounted && Array.isArray(fuRows)) {
          const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
          setRelatedFollowUps(
            fuRows.map((f) => ({
              id: f.id,
              type: cap(f.type || f.followUpType) || "Call",
              dueDate: f.scheduledAt
                ? new Date(f.scheduledAt).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Not scheduled",
              notes:
                f.outcome ||
                f.description ||
                f.discussionNotes ||
                "Follow-up scheduled",
              status: cap(f.status) || "Pending",
            }))
          );
        }
        const dealRows =
          dealsRes?.data?.deals || dealsRes?.data?.rows || dealsRes?.data || [];
        if (mounted && Array.isArray(dealRows)) {
          setRelatedDeals(
            dealRows
              .filter((d) => !d.leadId || d.leadId === leadId)
              .map((d) => ({
                id: d.id,
                dealNumber: d.dealNumber || "",
                name: d.name || "Untitled Deal",
                value: Number(d.value ?? d.estimatedValue ?? 0),
                probability: Number(d.probability ?? d.winningProbability ?? 0),
                status: d.status
                  ? d.status.charAt(0).toUpperCase() + d.status.slice(1)
                  : "Open",
                expectedClose: d.expectedCloseDate
                  ? new Date(d.expectedCloseDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—",
              }))
          );
        }
      } catch {
        // Keep fallback
      }
    };
    fetchLead();
    return () => {
      mounted = false;
    };
  }, [leadId]);

  const handleSaveLeadInfo = async () => {
    const targetLeadId = leadId || leadData.id;
    const matchedStage = stages.find((s) => s.name === stage);
    setSavingInfo(true);
    try {
      await axiosPut(`/leads/${targetLeadId}`, {
        ...(matchedStage?.id && (leadData.pipelineId || pipelineId)
          ? {
              pipelineId: leadData.pipelineId || pipelineId,
              stageId: matchedStage.id,
            }
          : {}),
        temperature: (temperature || "warm").toLowerCase(),
        priority: (priority || "medium").toLowerCase(),
      });
      setLeadData((prev) => ({
        ...prev,
        stage,
        temp: temperature,
        priority,
      }));
      showSnackbar("Lead information updated.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to update lead information.",
        "error"
      );
    } finally {
      setSavingInfo(false);
    }
  };

  const handleLogActivity = async (e) => {
    e.preventDefault();
    if (!noteInput.trim()) {
      showSnackbar("Please enter interaction notes.", "error");
      return;
    }
    setLoggingNote(true);
    const targetLeadId = leadId || leadData.id;
    try {
      const res = await axiosPost(`/leads/${targetLeadId}/activities`, {
        outcome,
        notes: noteInput.trim(),
      });
      const created = res?.data;
      setTimeline((prev) => [
        {
          id: created?.id || `act-${Date.now()}`,
          title: created?.title || `Call Outcome: ${outcome}`,
          detail: created?.description || noteInput.trim(),
          time: "Just now",
          by: created?.user
            ? `${created.user.firstName || ""} ${created.user.lastName || ""}`.trim() ||
              created.user.email
            : "You",
        },
        ...prev,
      ]);
      setNoteInput("");
      showSnackbar("Interaction logged successfully.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to log interaction.",
        "error"
      );
    } finally {
      setLoggingNote(false);
    }
  };

  const openAssignModal = () => {
    setAssignSearch("");
    if (
      leadData.assignedToId &&
      employees.some((e) => e.id === leadData.assignedToId)
    ) {
      setAssignOwnerId(leadData.assignedToId);
    } else {
      setAssignOwnerId(employees[0]?.id || "");
    }
    setAssignOpen(true);
  };

  const handleConfirmAssign = async () => {
    const selectedEmp = employees.find((e) => e.id === assignOwnerId);
    if (!selectedEmp) return;
    setAssigning(true);
    const targetLeadId = leadId || leadData.id;
    try {
      await axiosPatch(`/leads/${targetLeadId}/assign`, {
        assignedToId: selectedEmp.id,
      });
      setLeadData((prev) => ({
        ...prev,
        assignedToId: selectedEmp.id,
        ownerName: selectedEmp.name,
      }));
      setTimeline((prev) => [
        {
          id: `act-${Date.now()}`,
          title: "Lead assigned",
          detail: `Assigned to ${selectedEmp.name}`,
          time: "Just now",
          by: "You",
        },
        ...prev,
      ]);
      showSnackbar(`Lead assigned to ${selectedEmp.name}.`, "success");
      setAssignOpen(false);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to assign lead.",
        "error"
      );
    } finally {
      setAssigning(false);
    }
  };

  const filteredEmployees = employees.filter((e) => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.team.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardShell activeNav="all-leads">
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title={leadData.name}
          subtitle={`${leadData.leadCode || leadData.id} - ${leadData.company}`}
          actions={
            <div className="flex items-center gap-2.5">
              <Button variant="primary" size="md" onClick={openAssignModal}>
                {leadData.ownerName ? "Reassign" : "Assign"}
              </Button>
              <Link href="/all-leads">
                <Button variant="outline" size="md" className="bg-[#F6F6F6] border-[#E8ECEF] text-[#0F172A]">
                  Back to All Leads
                </Button>
              </Link>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Lead Information */}
          <section className="crm-card lg:col-span-4 p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-[#F1F5F9]">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${leadData.avatarBg} text-[13px] font-semibold text-white`}
              >
                {leadData.initials}
              </span>
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">Lead Information</h2>
                <p className="text-[12px] text-[#64748B]">{leadData.city || "—"}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Phone</span>
                <span className="text-[#0F172A]">{leadData.phone || "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Email</span>
                <span className="text-[#0F172A] truncate">{leadData.email || "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Product</span>
                <span className="text-[#0F172A]">{leadData.product}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Est. Budget</span>
                <span className="font-semibold text-[#0F172A]">
                  ₹{Number(leadData.budget).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Assigned To</span>
                <span
                  className={`inline-flex items-center justify-center rounded-md px-2.5 py-0.5 text-[12px] font-medium ${
                    leadData.ownerName
                      ? "bg-[#D1FAE5] text-[#059669]"
                      : "bg-[#FEF3C7] text-[#92400E]"
                  }`}
                >
                  {leadData.ownerName || "Unassigned"}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
              <Dropdown
                variant="light"
                label="Stage"
                value={stage}
                onChange={setStage}
                options={
                  stages.length > 0
                    ? stages.map((s) => s.name)
                    : PIPELINE_STAGES.map((s) => s.name)
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <Dropdown
                  variant="light"
                  label="Temperature"
                  value={temperature}
                  onChange={setTemperature}
                  options={["Hot", "Warm", "Cold"]}
                />
                <Dropdown
                  variant="light"
                  label="Priority"
                  value={priority}
                  onChange={setPriority}
                  options={["Low", "Medium", "High", "Urgent"]}
                />
              </div>
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                disabled={savingInfo}
                onClick={handleSaveLeadInfo}
              >
                {savingInfo ? "Saving..." : "Save Lead Info"}
              </Button>
            </div>
          </section>

          {/* Right: Tabs + Activity Logger */}
          <section className="lg:col-span-8 space-y-4">
            <div className="crm-card p-5 space-y-4">
              <h3 className="text-[16px] font-semibold text-[#0F172A]">Log Interaction</h3>
              <form onSubmit={handleLogActivity} className="grid grid-cols-1 sm:grid-cols-[200px_1fr_auto] gap-3 items-end">
                <Dropdown
                  variant="light"
                  label="Outcome"
                  value={outcome}
                  onChange={setOutcome}
                  options={["Interested", "Not Interested", "No Response", "Call Back", "Wrong Number"]}
                />
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-[#475569]">Notes</label>
                  <input
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add call or meeting summary..."
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="md" disabled={loggingNote}>
                  {loggingNote ? "Saving..." : "Save Note"}
                </Button>
              </form>
            </div>

            <Tabs
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: "timeline", label: "Activity timeline", count: timeline.length },
                { value: "followups", label: "Follow-ups", count: relatedFollowUps.length },
                { value: "deals", label: "Deals", count: relatedDeals.length },
              ]}
            />

            <div className="crm-card p-5">
              {activeTab === "timeline" && (
                <div className="space-y-4">
                  {timeline.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-[14px] font-semibold text-[#0F172A]">{item.title}</p>
                        <p className="mt-1 text-[13px] text-[#475569]">{item.detail}</p>
                        <p className="mt-1 text-[11.5px] text-[#94A3B8]">By {item.by}</p>
                      </div>
                      <span className="shrink-0 text-[12px] text-[#94A3B8]">{item.time}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "followups" && (
                <div className="space-y-3">
                  {relatedFollowUps.length === 0 ? (
                    <p className="text-[13px] text-[#64748B]">No follow-ups scheduled for this lead.</p>
                  ) : (
                    relatedFollowUps.map((f) => (
                      <div key={f.id} className="flex items-center justify-between rounded-xl border border-[#EEF2F6] p-3.5">
                        <div>
                          <p className="text-[14px] font-semibold text-[#0F172A]">{f.type} — {f.dueDate}</p>
                          <p className="text-[12.5px] text-[#64748B]">{f.notes}</p>
                        </div>
                        <span className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-[11.5px] text-[#0B63B8]">
                          {f.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "deals" && (
                <div className="space-y-3">
                  {relatedDeals.length === 0 ? (
                    <p className="text-[13px] text-[#64748B]">No deals linked to this lead yet.</p>
                  ) : (
                    relatedDeals.map((d) => (
                      <div key={d.id} className="flex items-center justify-between rounded-xl border border-[#EEF2F6] p-3.5">
                        <div>
                          <p className="text-[14px] font-semibold text-[#0F172A]">{d.name}</p>
                          <p className="text-[12.5px] text-[#64748B]">Expected close: {d.expectedClose}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[14px] font-semibold text-[#0F172A]">
                            ₹{d.value.toLocaleString("en-IN")}
                          </p>
                          <p className="text-[11.5px] text-[#059669]">{d.probability}% probability</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <Modal
        open={assignOpen}
        onClose={() => !assigning && setAssignOpen(false)}
        title="Assign Lead"
        description={`Assign ${leadData.name} to an active team member.`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="soft"
              disabled={assigning}
              onClick={() => setAssignOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={assigning || !assignOwnerId || employees.length === 0}
              onClick={handleConfirmAssign}
            >
              {assigning ? "Assigning..." : "Assign"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {employees.length === 0 ? (
            <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[13px] text-[#64748B]">
              No active employees found. Please add employees in Team &amp; Employees first.
            </p>
          ) : (
            <>
              <input
                type="text"
                value={assignSearch}
                onChange={(e) => setAssignSearch(e.target.value)}
                placeholder="Search employee by name, role, or team..."
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#0B63B8] focus:outline-none"
              />
              <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {filteredEmployees.length === 0 ? (
                  <p className="py-4 text-center text-[13px] text-[#64748B]">
                    No matching employees found.
                  </p>
                ) : (
                  filteredEmployees.map((emp) => {
                    const isSelected = emp.id === assignOwnerId;
                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => setAssignOwnerId(emp.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#00213E] bg-[#EEF6FF]"
                            : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B63B8] to-[#00213E] text-[11px] font-semibold text-white">
                            {emp.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-medium text-[#0F172A]">
                              {emp.name}
                            </p>
                            <p className="truncate text-[11.5px] text-[#64748B]">
                              {emp.role}
                              {emp.team ? ` • ${emp.team}` : ""}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#00213E] bg-[#00213E]"
                              : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </Modal>
    </DashboardShell>
  );
}
