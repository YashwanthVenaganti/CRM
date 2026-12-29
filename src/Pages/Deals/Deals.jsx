"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { axiosGet, axiosPatch, axiosPost, axiosPut } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import Loader from "@/Components/common/Loader";
import DealsMetricCards from "@/Pages/Deals/DealsMetricCards";
import { PRODUCTS_LIST } from "@/data/crmData";

const STATUS_OPTIONS = ["Open", "Won", "Lost"];

const DEFAULT_LOST_REASONS = [
  "Budget Issue",
  "Not Interested",
  "Competitor Selected",
  "No Response",
  "Requirement Cancelled",
  "Pricing Issue",
  "Product Not Suitable",
  "Timeline Issue",
  "Other",
];

const AVATAR_GRADIENTS = [
  "from-[#334155] to-[#0F172A]",
  "from-[#0B63B8] to-[#022C4E]",
  "from-[#0F766E] to-[#134E4A]",
  "from-[#4338CA] to-[#1E1B4B]",
];

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function getAvatarGradient(name = "") {
  const hash = Array.from(name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function getProbabilityPillClass(probability) {
  if (probability >= 70) return "bg-[#D1FAE5] text-[#065F46]";
  if (probability >= 45) return "bg-[#FFEDD5] text-[#9A3412]";
  if (probability >= 25) return "bg-[#FEF9C3] text-[#854D0E]";
  return "bg-[#FEE2E2] text-[#991B1B]";
}

const mapBackendDeal = (d) => {
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
  const leadName = d.lead
    ? `${d.lead.firstName || ""} ${d.lead.lastName || ""}`.trim()
    : "";
  const contactName = d.contact
    ? `${d.contact.firstName || ""} ${d.contact.lastName || ""}`.trim()
    : "";
  const company =
    d.organization?.name ||
    d.lead?.companyName ||
    "Direct Client";
  const owner = d.owner
    ? `${d.owner.firstName || ""} ${d.owner.lastName || ""}`.trim()
    : "Admin";

  return {
    id: d.id,
    dealNumber: d.dealNumber || d.id,
    name: d.name || "Untitled Deal",
    leadId: d.leadId || "",
    leadCode: d.lead?.leadNumber || d.leadId || "",
    leadName: leadName || contactName || d.name,
    company,
    value: Number(d.value ?? d.estimatedValue ?? 0),
    probability: Number(d.probability ?? d.winningProbability ?? 0),
    status: cap(d.status) || "Open",
    stageId: d.stageId || d.stage?.id || "",
    stageName: d.stage?.name || "Open",
    expectedClose: d.expectedCloseDate
      ? new Date(d.expectedCloseDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
    owner,
  };
};

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [qualifiedLeads, setQualifiedLeads] = useState([]);
  const [stages, setStages] = useState([]);
  const [owners, setOwners] = useState([]);
  const [lostReasons, setLostReasons] = useState(DEFAULT_LOST_REASONS);
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lostModalDealId, setLostModalDealId] = useState(null);
  const [selectedLostReason, setSelectedLostReason] = useState(DEFAULT_LOST_REASONS[0]);

  const [form, setForm] = useState({
    name: "",
    leadId: "",
    product: PRODUCTS_LIST[0],
    ownerId: "",
    value: "",
    probability: "60",
    expectedCloseDate: "",
    pipelineId: "",
    stageId: "",
    competitor: "",
    notes: "",
    status: "open",
  });

  useEffect(() => {
    let mounted = true;
    const cached = readPageCache("deals_list_v1");
    if (Array.isArray(cached)) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        setDeals(cached);
        setLoading(false);
      });
    }

    const loadAll = async () => {
      try {
        const [dealsRes, leadsRes, pipelineRes, usersRes, lostReasonsRes] =
          await Promise.all([
            axiosGet("/deals", { limit: 100 }).catch(() => null),
            axiosGet("/leads", { limit: 100, page: 1 }).catch(() => null),
            axiosGet("/dashboard/pipeline").catch(() => null),
            axiosGet("/users", { limit: 100 }).catch(() => null),
            axiosGet("/lost-reasons", { isActive: true }).catch(() => null),
          ]);
        if (!mounted) return;

        const rawReasons = Array.isArray(lostReasonsRes?.data)
          ? lostReasonsRes.data
          : Array.isArray(lostReasonsRes?.data?.rows)
            ? lostReasonsRes.data.rows
            : [];
        const reasonNames = rawReasons.map((r) => r.name).filter(Boolean);
        if (reasonNames.length > 0) {
          setLostReasons(reasonNames);
          setSelectedLostReason(reasonNames[0]);
        }

        const dealRows = Array.isArray(dealsRes?.data)
          ? dealsRes.data
          : Array.isArray(dealsRes?.data?.deals)
            ? dealsRes.data.deals
            : Array.isArray(dealsRes?.data?.rows)
              ? dealsRes.data.rows
              : [];
        const mappedDeals = dealRows.map(mapBackendDeal);
        setDeals(mappedDeals);
        writePageCache("deals_list_v1", mappedDeals);
        const usedLeadIds = new Set(
          mappedDeals.map((d) => d.leadId).filter(Boolean)
        );

        // Pipeline stages
        let resolvedPipelineId = "";
        let resolvedStages = [];
        if (Array.isArray(pipelineRes?.data) && pipelineRes.data.length > 0) {
          const defaultPipeline =
            pipelineRes.data.find((p) => p.isDefault) || pipelineRes.data[0];
          resolvedPipelineId = defaultPipeline.id || "";
          const rawStages = Array.isArray(defaultPipeline?.stages)
            ? defaultPipeline.stages
            : pipelineRes.data;
          resolvedStages = [...rawStages].sort(
            (a, b) => Number(a.position ?? 0) - Number(b.position ?? 0)
          );
        }

        // Fetch all pages of leads if totalPages > 1
        let leadRows = Array.isArray(leadsRes?.data)
          ? leadsRes.data
          : Array.isArray(leadsRes?.data?.leads)
            ? leadsRes.data.leads
            : Array.isArray(leadsRes?.data?.rows)
              ? leadsRes.data.rows
              : [];
        const totalLeadPages = Number(
          leadsRes?.pagination?.totalPages ?? leadsRes?.meta?.totalPages ?? 1
        );
        if (totalLeadPages > 1) {
          const extra = await Promise.all(
            Array.from({ length: Math.min(totalLeadPages - 1, 9) }, (_, i) =>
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

        // Exclude 1st stage: show all stages after the 1st stage for Deals & Opportunities
        const firstStageId = resolvedStages[0]?.id;
        const firstStagePos = Number(resolvedStages[0]?.position ?? 1);
        const dealStages = resolvedStages.filter(
          (s, idx) => idx > 0 && Number(s.position ?? idx + 1) > firstStagePos
        );
        setStages(dealStages.length > 0 ? dealStages : resolvedStages);

        // Show leads from all stages except the 1st (beginning) stage
        const stagePosMap = new Map(
          resolvedStages.map((s) => [s.id, Number(s.position ?? 0)])
        );
        const eligibleLeads = leadRows.filter((l) => {
          const sid = l.stageId || l.stage?.id;
          if (!sid) return false;
          if (firstStageId && sid === firstStageId) return false;
          const pos = stagePosMap.get(sid) ?? Number(l.stage?.position ?? 0);
          const isLost = l.status === "lost" || l.stage?.outcome === "lost";
          return !isLost && (pos > firstStagePos || (firstStageId && sid !== firstStageId));
        });
        const finalLeads = eligibleLeads;
        setQualifiedLeads(finalLeads);

        // Owners
        const userRows = Array.isArray(usersRes?.data)
          ? usersRes.data
          : Array.isArray(usersRes?.data?.users)
            ? usersRes.data.users
            : Array.isArray(usersRes?.data?.rows)
              ? usersRes.data.rows
              : [];
        const mappedOwners = userRows
          .filter((u) => !u.role?.isSystemRole && u.role?.name !== "Super Admin")
          .map((u) => ({
            id: u.id,
            name:
              `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
              u.email ||
              "Executive",
          }));
        setOwners(mappedOwners);

        const firstLead =
          finalLeads.find((l) => !usedLeadIds.has(l.id)) || null;
        const firstLeadName = firstLead
          ? `${firstLead.firstName || ""} ${firstLead.lastName || ""}`.trim()
          : "";
        const firstCompany = firstLead?.organization?.name || firstLeadName || "";
        const defaultProduct = firstLead?.productInterest || PRODUCTS_LIST[0];
        setForm((prev) => ({
          ...prev,
          leadId: firstLead?.id || "",
          name: firstCompany ? `${firstCompany} - ${defaultProduct}` : "",
          product: defaultProduct,
          ownerId: firstLead?.assignedToId || mappedOwners[0]?.id || "",
          value: firstLead?.budget ? String(firstLead.budget) : "200000",
          pipelineId: resolvedPipelineId,
          stageId:
            (dealStages.some((s) => s.id === firstLead?.stageId)
              ? firstLead?.stageId
              : dealStages[0]?.id) ||
            resolvedStages[0]?.id ||
            "",
        }));
      } catch {
        // Keep empty defaults if unauthenticated
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadAll();
    return () => {
      mounted = false;
    };
  }, []);

  const availableLeadsForDeal = useMemo(() => {
    const usedIds = new Set(deals.map((d) => d.leadId).filter(Boolean));
    return qualifiedLeads.filter((l) => !usedIds.has(l.id));
  }, [qualifiedLeads, deals]);

  const selectedLeadObj = useMemo(
    () => availableLeadsForDeal.find((l) => l.id === form.leadId) || null,
    [availableLeadsForDeal, form.leadId]
  );

  const handleLeadSelect = (nextLeadId) => {
    const lead = qualifiedLeads.find((l) => l.id === nextLeadId);
    const fullName = lead
      ? `${lead.firstName || ""} ${lead.lastName || ""}`.trim()
      : "";
    const company = lead?.organization?.name || fullName || "";
    setForm((p) => ({
      ...p,
      leadId: nextLeadId,
      name: company ? `${company} - ${p.product}` : p.name,
      value: lead?.budget ? String(lead.budget) : p.value,
      ownerId: lead?.assignedToId || p.ownerId,
      stageId: lead?.stageId || p.stageId,
    }));
  };

  const stats = useMemo(() => {
    const openDeals = deals.filter((d) => d.status === "Open");
    const openVal = openDeals.reduce((s, d) => s + d.value, 0);
    const weightedVal = openDeals.reduce(
      (s, d) => s + Math.round((d.value * d.probability) / 100),
      0
    );
    const wonVal = deals
      .filter((d) => d.status === "Won")
      .reduce((s, d) => s + d.value, 0);
    return {
      openVal,
      openCount: openDeals.length,
      weightedVal,
      wonVal,
    };
  }, [deals]);

  const visibleDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deals;
    return deals.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.dealNumber.toLowerCase().includes(q) ||
        d.leadCode.toLowerCase().includes(q) ||
        d.leadName.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [deals, search]);

  const handleStatusChange = async (dealId, nextStatus) => {
    const normalized = nextStatus.toLowerCase();
    if (normalized === "lost") {
      setLostModalDealId(dealId);
      setSelectedLostReason(lostReasons[0] || DEFAULT_LOST_REASONS[0]);
      return;
    }

    const prevDeals = deals;
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, status: nextStatus } : d))
    );
    try {
      await axiosPatch(`/deals/${dealId}/status`, {
        status: normalized,
      });
      showSnackbar(
        normalized === "won"
          ? "Deal closed as Won and converted to Customer!"
          : `Deal status updated to ${nextStatus}.`
      );
    } catch {
      setDeals(prevDeals);
      showSnackbar("Failed to update deal status.", "error");
    }
  };

  const handleConfirmLostDeal = async (e) => {
    e.preventDefault();
    if (!lostModalDealId) return;
    if (!selectedLostReason) {
      showSnackbar("Please select a lost reason.", "error");
      return;
    }

    const prevDeals = deals;
    setDeals((prev) =>
      prev.map((d) => (d.id === lostModalDealId ? { ...d, status: "Lost" } : d))
    );
    try {
      await axiosPatch(`/deals/${lostModalDealId}/status`, {
        status: "lost",
        lostReason: selectedLostReason,
      });
      showSnackbar("Deal marked as Lost.");
      setLostModalDealId(null);
    } catch {
      setDeals(prevDeals);
      showSnackbar("Failed to mark deal as Lost.", "error");
    }
  };

  const handleStageChange = async (dealId, nextStageId) => {
    const stageObj = stages.find((s) => s.id === nextStageId);
    const prevDeals = deals;
    setDeals((prev) =>
      prev.map((d) =>
        d.id === dealId
          ? { ...d, stageId: nextStageId, stageName: stageObj?.name || d.stageName }
          : d
      )
    );
    try {
      await axiosPut(`/deals/${dealId}`, { stageId: nextStageId });
      showSnackbar("Deal stage updated.");
    } catch {
      setDeals(prevDeals);
      showSnackbar("Failed to update deal stage.", "error");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showSnackbar("Deal name is required.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        leadId: form.leadId || undefined,
        contactId: selectedLeadObj?.contactId || undefined,
        organizationId: selectedLeadObj?.organizationId || undefined,
        pipelineId: form.pipelineId || undefined,
        stageId: form.stageId || undefined,
        ownerId: form.ownerId || undefined,
        value: Number(form.value) || 0,
        currency: "INR",
        probability: Math.min(100, Math.max(0, Number(form.probability) || 0)),
        expectedCloseDate: form.expectedCloseDate || undefined,
        competitor: form.competitor.trim() || undefined,
        notes: form.notes.trim() || undefined,
        product: form.product || undefined,
        status: form.status || "open",
      };
      const res = await axiosPost("/deals", payload);
      if (res?.data) {
        const createdDeal = mapBackendDeal(res.data);
        const nextDeals = [createdDeal, ...deals];
        setDeals(nextDeals);
        const usedIds = new Set(nextDeals.map((d) => d.leadId).filter(Boolean));
        const nextAvailable = qualifiedLeads.find((l) => !usedIds.has(l.id));
        const nextCompany =
          nextAvailable?.organization?.name ||
          (nextAvailable
            ? `${nextAvailable.firstName || ""} ${nextAvailable.lastName || ""}`.trim()
            : "");
        setForm((p) => ({
          ...p,
          leadId: nextAvailable?.id || "",
          name: nextCompany ? `${nextCompany} - ${PRODUCTS_LIST[0]}` : "",
          value: nextAvailable?.budget ? String(nextAvailable.budget) : "200000",
          competitor: "",
          notes: "",
        }));
        showSnackbar("Deal created successfully.");
        setOpenNew(false);
      }
    } catch {
      showSnackbar("Unable to create deal.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const weightedPreview = Math.round(
    ((Number(form.value) || 0) * Math.min(100, Math.max(0, Number(form.probability) || 0))) /
      100
  );

  const columns = [
    {
      key: "owner",
      header: "Owner",
      headerClassName: "py-3.5 pl-6 pr-3 font-normal",
      cellClassName: "py-4 pl-6 pr-3 align-middle",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
              row.owner
            )} text-[11px] font-semibold text-white`}
          >
            {getInitials(row.owner)}
          </span>
          <div className="min-w-0">
            <p className="font-delight text-[13.5px] font-normal leading-snug text-[#0F172A] truncate">
              {row.owner}
            </p>
            <p className="font-delight text-[11px] font-normal leading-snug text-[#B8C0CC]">
              {row.leadCode || row.dealNumber}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "name",
      header: "Deal & Company",
      render: (row) => (
        <div>
          {row.leadId ? (
            <Link
              href={`/all-leads/${row.leadId}`}
              className="font-delight text-[13.5px] font-normal leading-snug text-[#0F172A] hover:text-[#0B63B8] hover:underline"
            >
              {row.name} ({row.dealNumber})
            </Link>
          ) : (
            <span className="font-delight text-[13.5px] text-[#0F172A]">
              {row.name} ({row.dealNumber})
            </span>
          )}
          <p className="text-[11px] text-[#64748B]">
            {row.leadName} · {row.company}
          </p>
        </div>
      ),
    },
    {
      key: "stage",
      header: "Deal Stage",
      render: (row) =>
        stages.length > 0 ? (
          <select
            aria-label={`Stage for ${row.name}`}
            value={row.stageId}
            onChange={(e) => handleStageChange(row.id, e.target.value)}
            className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[12px] text-[#0F172A] focus:border-[#0B63B8] focus:outline-none cursor-pointer"
          >
            {stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-[12.5px] text-[#475569]">{row.stageName}</span>
        ),
    },
    {
      key: "value",
      header: "Value",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          ₹{row.value.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "probability",
      header: "Probability",
      render: (row) => (
        <span
          className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-[12px] font-medium ${getProbabilityPillClass(
            row.probability
          )}`}
        >
          {row.probability}%
        </span>
      ),
    },
    {
      key: "weighted",
      header: "Weighted",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          ₹{Math.round((row.value * row.probability) / 100).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "expectedClose",
      header: "Expected Close",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.expectedClose}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      headerClassName: "py-3.5 pl-3 pr-6 font-normal",
      cellClassName: "py-4 pl-3 pr-6 align-middle",
      render: (row) => (
        <div className="relative inline-flex items-center">
          <select
            aria-label={`Status for ${row.name}`}
            value={row.status}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            className="h-8 appearance-none rounded-lg border border-[#E2E8F0] bg-white pl-3 pr-7 font-delight text-[12.5px] font-normal text-[#0F172A] hover:border-[#CBD5E1] focus:border-[#0B63B8] focus:outline-none cursor-pointer"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute right-2.5 text-[#64748B]"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="deals" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Deals & Opportunities"
          subtitle="Expected weighted revenue = deal value × winning probability. Closing one deal does not close other active deals on the same lead."
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={() => setOpenNew(true)}
              icon={
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00C853] text-white">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              }
            >
              New Deal
            </Button>
          }
        />

        <DealsMetricCards
          openVal={stats.openVal}
          openCount={stats.openCount}
          weightedVal={stats.weightedVal}
          wonVal={stats.wonVal}
        />

        <section className="crm-card overflow-hidden">
          {loading && visibleDeals.length === 0 ? (
            <Loader label="Loading deals & opportunities..." />
          ) : (
            <DataTable
              columns={columns}
              data={visibleDeals}
              rowKey="id"
              minWidthClass="min-w-[920px]"
              showToolbar={false}
              showPagination={visibleDeals.length > 10}
            />
          )}
        </section>
      </div>

      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="New Deal"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-deal-form" variant="primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Deal"}
            </Button>
          </>
        }
      >
        <form id="new-deal-form" onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">
              Deal Name *
            </label>
            <input
              required
              placeholder="e.g. Acme Corp - Enterprise CRM"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>

          <Dropdown
            variant="light"
            label="Related Qualified Lead *"
            value={form.leadId}
            onChange={handleLeadSelect}
            options={
              availableLeadsForDeal.length > 0
                ? availableLeadsForDeal.map((l) => {
                    const name = `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead";
                    const comp = l.organization?.name || l.companyName || "Direct";
                    const st = l.stage?.name ? ` (${l.stage.name})` : "";
                    return {
                      label: `${name} — ${comp}${st}`,
                      value: l.id,
                    };
                  })
                : [{ label: "No available qualified leads", value: "" }]
            }
          />

          {selectedLeadObj && (
            <div className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-[12px] text-[#475569]">
              Contact / Company:{" "}
              <strong className="text-[#0F172A]">
                {`${selectedLeadObj.firstName || ""} ${selectedLeadObj.lastName || ""}`.trim()}
              </strong>{" "}
              ({selectedLeadObj.organization?.name || selectedLeadObj.companyName || "Direct"})
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Product / Service
              </label>
              <input
                placeholder="Enter product or service"
                value={form.product}
                onChange={(e) => setForm((p) => ({ ...p, product: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>

            <Dropdown
              variant="light"
              label="Deal Owner"
              value={form.ownerId}
              onChange={(val) => setForm((p) => ({ ...p, ownerId: val }))}
              options={
                owners.length > 0
                  ? owners.map((o) => ({ label: o.name, value: o.id }))
                  : [{ label: "Current User", value: "" }]
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Estimated Deal Value (₹) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Winning Probability (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.probability}
                onChange={(e) => setForm((p) => ({ ...p, probability: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#CBE5FF] bg-[#EEF6FF] px-3 py-2 text-[12.5px] text-[#00213E]">
            Weighted Expected Revenue:{" "}
            <strong>₹{weightedPreview.toLocaleString("en-IN")}</strong>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Dropdown
              variant="light"
              label="Deal Stage"
              value={form.stageId}
              onChange={(val) => setForm((p) => ({ ...p, stageId: val }))}
              options={
                stages.length > 0
                  ? stages.map((s) => ({ label: s.name, value: s.id }))
                  : [{ label: "Default Stage", value: "" }]
              }
            />

            <Dropdown
              variant="light"
              label="Deal Status"
              value={form.status}
              onChange={(val) => setForm((p) => ({ ...p, status: val }))}
              options={[
                { label: "Open", value: "open" },
                { label: "Won", value: "won" },
                { label: "Lost", value: "lost" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Expected Closing Date
              </label>
              <input
                type="date"
                value={form.expectedCloseDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, expectedCloseDate: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Competitor Information
              </label>
              <input
                placeholder="Optional"
                value={form.competitor}
                onChange={(e) =>
                  setForm((p) => ({ ...p, competitor: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">
              Notes
            </label>
            <textarea
              rows={2}
              placeholder="Optional notes..."
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(lostModalDealId)}
        onClose={() => setLostModalDealId(null)}
        title="Select Lost Reason"
        footer={
          <>
            <Button variant="soft" onClick={() => setLostModalDealId(null)}>
              Cancel
            </Button>
            <Button type="submit" form="lost-reason-form" variant="primary">
              Confirm Lost
            </Button>
          </>
        }
      >
        <form id="lost-reason-form" onSubmit={handleConfirmLostDeal} className="space-y-4">
          <Dropdown
            variant="light"
            label="Lost Reason *"
            value={selectedLostReason}
            onChange={setSelectedLostReason}
            options={lostReasons}
          />
        </form>
      </Modal>
    </DashboardShell>
  );
}
