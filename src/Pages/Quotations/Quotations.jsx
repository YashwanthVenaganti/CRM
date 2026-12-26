"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import { INITIAL_DEALS, INITIAL_QUOTATIONS } from "@/data/crmData";

const DISCOUNT_APPROVAL_THRESHOLD = 10;

export default function Quotations() {
  const [quotations, setQuotations] = useState(INITIAL_QUOTATIONS);
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);
  const [dealId, setDealId] = useState(INITIAL_DEALS[0].id);
  const [discount, setDiscount] = useState("5");

  const visibleQuotations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter(
      (item) =>
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.dealName.toLowerCase().includes(q) ||
        item.preparedBy.toLowerCase().includes(q)
    );
  }, [quotations, search]);

  const handleCreate = (e) => {
    e.preventDefault();
    const deal = INITIAL_DEALS.find((d) => d.id === dealId) || INITIAL_DEALS[0];
    const disc = Math.min(50, Math.max(0, Number(discount) || 0));
    setQuotations((prev) => [
      {
        id: `QT-${207 + prev.length}`,
        dealId: deal.id,
        dealName: deal.name,
        amount: deal.value,
        discount: disc,
        validTill: "15 Jan 2027",
        preparedBy: "Executive A",
        status: disc > DISCOUNT_APPROVAL_THRESHOLD ? "Pending Approval" : "Sent",
      },
      ...prev,
    ]);
    setOpenNew(false);
  };

  const handleApprove = (id) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status: "Sent" } : q))
    );
  };

  const columns = [
    { key: "id", header: "Quotation" },
    { key: "dealName", header: "Deal" },
    {
      key: "amount",
      header: "Amount",
      render: (row) => `₹${row.amount.toLocaleString("en-IN")}`,
    },
    {
      key: "discount",
      header: "Discount",
      render: (row) => `${row.discount}%`,
    },
    {
      key: "netAmount",
      header: "Net amount",
      render: (row) =>
        `₹${Math.round(row.amount * (1 - row.discount / 100)).toLocaleString("en-IN")}`,
    },
    { key: "validTill", header: "Valid till" },
    { key: "preparedBy", header: "Prepared by" },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`inline-flex rounded-md px-2.5 py-1 text-[11.5px] ${
            row.status === "Accepted" || row.status === "Sent"
              ? "bg-[#D1FAE5] text-[#059669]"
              : "bg-[#FEF3C7] text-[#B45309]"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      render: (row) =>
        row.status === "Pending Approval" ? (
          <button
            type="button"
            onClick={() => handleApprove(row.id)}
            className="rounded-md bg-[#CBE5FF] px-3 py-1 text-[11.5px] text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors cursor-pointer"
          >
            Approve &amp; Send
          </button>
        ) : null,
    },
  ];

  return (
    <DashboardShell activeNav="quotations" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Quotations & Proposals"
          subtitle={`Discounts above ${DISCOUNT_APPROVAL_THRESHOLD}% need approval before sending.`}
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={() => setOpenNew(true)}
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              }
            >
              New quotation
            </Button>
          }
        />

        <section className="crm-card overflow-hidden">
          <DataTable
            columns={columns}
            data={visibleQuotations}
            rowKey="id"
            showToolbar
            showPagination
          />
        </section>
      </div>

      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="New quotation"
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-quote-form" variant="primary">
              Generate Quotation
            </Button>
          </>
        }
      >
        <form id="new-quote-form" onSubmit={handleCreate} className="space-y-4">
          <Dropdown
            variant="light"
            label="Deal *"
            value={dealId}
            onChange={setDealId}
            options={INITIAL_DEALS.map((d) => ({
              label: `${d.name} (₹${d.value.toLocaleString("en-IN")})`,
              value: d.id,
            }))}
          />
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">
              Discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
            {Number(discount) > DISCOUNT_APPROVAL_THRESHOLD && (
              <p className="mt-1.5 text-[11.5px] text-[#B45309]">
                Exceeds {DISCOUNT_APPROVAL_THRESHOLD}% — will be queued for manager approval.
              </p>
            )}
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
