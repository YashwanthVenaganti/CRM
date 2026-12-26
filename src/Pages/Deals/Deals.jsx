"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import DealsMetricCards from "@/Pages/Deals/DealsMetricCards";
import { INITIAL_DEALS, INITIAL_LEADS } from "@/data/crmData";

const STATUS_OPTIONS = ["Open", "Won", "Lost", "On Hold"];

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

export default function Deals() {
  const [deals, setDeals] = useState(INITIAL_DEALS);
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);

  const [form, setForm] = useState({
    leadId: INITIAL_LEADS[0].id,
    value: "250000",
    probability: "60",
    expectedClose: "20 Jan 2027",
  });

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
        d.id.toLowerCase().includes(q) ||
        d.leadId.toLowerCase().includes(q) ||
        d.leadName.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [deals, search]);

  const handleStatusChange = (dealId, nextStatus) => {
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, status: nextStatus } : d))
    );
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const lead = INITIAL_LEADS.find((l) => l.id === form.leadId) || INITIAL_LEADS[0];
    setDeals((prev) => [
      {
        id: `DL-${501 + prev.length}`,
        name: `${lead.company} - ${lead.product}`,
        leadId: lead.id,
        leadName: lead.name,
        owner: lead.ownerName || "Rohan Verma",
        value: Number(form.value) || 100000,
        probability: Math.min(100, Math.max(0, Number(form.probability) || 50)),
        expectedClose: form.expectedClose,
        status: "Open",
      },
      ...prev,
    ]);
    setOpenNew(false);
  };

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
              {row.leadId}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "name",
      header: "Deal",
      render: (row) => (
        <Link
          href={`/all-leads/${row.leadId}`}
          className="font-delight text-[13.5px] font-normal leading-snug text-[#0F172A] hover:text-[#0B63B8] hover:underline"
        >
          {row.name} ({row.id})
        </Link>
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
          subtitle="Expected revenue = deal value x winning probability."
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
          <DataTable
            columns={columns}
            data={visibleDeals}
            rowKey="id"
            minWidthClass="min-w-[820px]"
            showToolbar={false}
            showPagination={visibleDeals.length > 10}
          />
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
            <Button type="submit" form="new-deal-form" variant="primary">
              Create Deal
            </Button>
          </>
        }
      >
        <form id="new-deal-form" onSubmit={handleCreate} className="space-y-4">
          <Dropdown
            variant="light"
            label="Related lead *"
            value={form.leadId}
            onChange={(val) => setForm((p) => ({ ...p, leadId: val }))}
            options={INITIAL_LEADS.map((l) => ({
              label: `${l.name} — ${l.company}`,
              value: l.id,
            }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Estimated value (₹)
              </label>
              <input
                type="number"
                required
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">
                Winning probability (%)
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
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">
              Expected closing date
            </label>
            <input
              value={form.expectedClose}
              onChange={(e) => setForm((p) => ({ ...p, expectedClose: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
