"use client";

import React, { useEffect, useMemo, useState } from "react";
import { axiosGet, axiosPatch, axiosPost } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import Loader from "@/Components/common/Loader";

const STATUS_OPTIONS = ["Draft", "Sent", "Accepted", "Rejected", "Expired"];
const DISCOUNT_APPROVAL_THRESHOLD_PCT = 10;

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
const fmtCurrency = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

const mapBackendQuotation = (q) => {
  const companyName =
    q.organization?.name ||
    q.customer?.name ||
    q.lead?.companyName ||
    "Direct Client";
  const customerName = q.contact
    ? `${q.contact.firstName || ""} ${q.contact.lastName || ""}`.trim()
    : q.lead
      ? `${q.lead.firstName || ""} ${q.lead.lastName || ""}`.trim()
      : companyName;
  const recipientEmail =
    q.contact?.email || q.lead?.email || q.organization?.email || "";
  const subtotal = Number(q.subtotal || 0);
  const discountAmount = Number(q.discountAmount || 0);
  const taxAmount = Number(q.taxAmount || 0);
  const totalAmount = Number(q.totalAmount || 0);
  const discountPct =
    subtotal > 0 ? Number(((discountAmount / subtotal) * 100).toFixed(1)) : 0;

  return {
    id: q.id,
    quotationNumber: q.quotationNumber || q.id,
    revision: Number(q.revision || 1),
    dealId: q.dealId || "",
    dealName: q.deal?.name || "Quotation",
    companyName,
    customerName,
    recipientEmail,
    items: Array.isArray(q.items) ? q.items : [],
    subtotal,
    discountAmount,
    discountPct,
    taxAmount,
    totalAmount,
    issueDate: q.issueDate || "",
    validUntil: q.validUntil || "",
    validTill: q.validUntil
      ? new Date(q.validUntil).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
    terms: q.terms || "",
    notes: q.notes || "",
    preparedBy: q.createdBy
      ? `${q.createdBy.firstName || ""} ${q.createdBy.lastName || ""}`.trim()
      : "Admin",
    status: cap(q.status) || "Draft",
  };
};

function openPrintableDocument(row, mode = "quotation") {
  const isInvoice = mode === "invoice";
  const docTitle = isInvoice ? "INVOICE" : "QUOTATION";
  const docNum = isInvoice
    ? String(row.quotationNumber).replace(/^QT/i, "INV")
    : row.quotationNumber;
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const itemsRows =
    row.items.length > 0
      ? row.items
          .map(
            (it, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${esc(it.description)}</td>
            <td style="text-align:center;">${Number(it.quantity)}</td>
            <td style="text-align:right;">&#8377;${Number(it.unitPrice).toLocaleString("en-IN")}</td>
            <td style="text-align:right;">&#8377;${Number(it.discountAmount || 0).toLocaleString("en-IN")}</td>
            <td style="text-align:center;">${Number(it.taxRate || 0)}%</td>
            <td style="text-align:right;font-weight:600;">&#8377;${Number(it.lineTotal).toLocaleString("en-IN")}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="7" style="text-align:center;color:#64748B;">${esc(row.dealName)}</td></tr>`;

  const win = window.open("", "_blank", "width=920,height=740");
  if (!win) return;
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${esc(docTitle)} - ${esc(docNum)}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #0F172A; padding: 32px; }
          .top { display: flex; justify-content: space-between; border-bottom: 2px solid #011B38; padding-bottom: 16px; margin-bottom: 20px; }
          .brand { font-size: 18px; font-weight: 700; color: #011B38; }
          .badge { display: inline-block; background: #EFF6FF; color: #0858B2; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }
          .grid { display: flex; justify-content: space-between; margin-bottom: 22px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-bottom: 20px; }
          th { background: #011B38; color: #fff; padding: 9px 10px; text-align: left; }
          td { border-bottom: 1px solid #E2E8F0; padding: 9px 10px; }
          .totals { margin-left: auto; width: 280px; font-size: 13px; }
          .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
          .totals .grand { border-top: 2px solid #011B38; font-size: 15px; font-weight: 700; padding-top: 8px; margin-top: 4px; }
          .terms { margin-top: 24px; padding-top: 12px; border-top: 1px solid #E2E8F0; font-size: 12px; color: #475569; }
          .note { margin-top: 10px; font-size: 11px; color: #94A3B8; }
        </style>
      </head>
      <body>
        <div class="top">
          <div>
            <div class="brand">WTW Lead CRM</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px;">Prepared by: ${esc(row.preparedBy)}</div>
          </div>
          <div style="text-align:right;">
            <span class="badge">${esc(docTitle)}</span>
            <div style="font-size:16px;font-weight:700;margin-top:6px;">${esc(docNum)} (v${row.revision})</div>
            <div style="font-size:12px;color:#64748B;">Issue Date: ${esc(row.issueDate || "—")} | Valid Until: ${esc(row.validTill)}</div>
          </div>
        </div>
        <div class="grid">
          <div>
            <div style="font-size:11px;color:#64748B;text-transform:uppercase;">Bill To</div>
            <div style="font-weight:700;margin-top:4px;">${esc(row.companyName)}</div>
            <div>${esc(row.customerName)}</div>
            ${row.recipientEmail ? `<div style="color:#64748B;">${esc(row.recipientEmail)}</div>` : ""}
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:#64748B;text-transform:uppercase;">Opportunity</div>
            <div style="font-weight:600;margin-top:4px;">${esc(row.dealName)}</div>
            <div>Status: ${esc(row.status)}</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product / Service</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Unit Price</th>
              <th style="text-align:right;">Discount</th>
              <th style="text-align:center;">Tax</th>
              <th style="text-align:right;">Line Total</th>
            </tr>
          </thead>
          <tbody>${itemsRows}</tbody>
        </table>
        <div class="totals">
          <div><span>Subtotal</span><span>&#8377;${row.subtotal.toLocaleString("en-IN")}</span></div>
          <div><span>Discount</span><span>-&#8377;${row.discountAmount.toLocaleString("en-IN")}</span></div>
          <div><span>Tax</span><span>&#8377;${row.taxAmount.toLocaleString("en-IN")}</span></div>
          <div class="grand"><span>Total</span><span>&#8377;${row.totalAmount.toLocaleString("en-IN")}</span></div>
        </div>
        ${row.terms ? `<div class="terms"><strong>Terms &amp; Conditions:</strong><br/>${esc(row.terms)}</div>` : ""}
        ${!isInvoice ? `<div class="note">Note: This quotation is a commercial proposal and not a tax invoice.</div>` : ""}
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [deals, setDeals] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [emailModalRow, setEmailModalRow] = useState(null);
  const [emailTarget, setEmailTarget] = useState("");

  const [form, setForm] = useState({
    dealId: "",
    issueDate: new Date().toISOString().slice(0, 10),
    validUntil: "",
    terms: "50% advance on order confirmation, balance on delivery. Valid for 15 days.",
    notes: "",
    status: "draft",
    items: [
      {
        productId: "",
        description: "CRM Implementation & Setup",
        quantity: 1,
        unitPrice: 100000,
        discountAmount: 0,
        taxRate: 18,
      },
    ],
  });

  useEffect(() => {
    let mounted = true;
    const cached = readPageCache("quotations_list_v1");
    if (Array.isArray(cached)) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        setQuotations(cached);
        setLoading(false);
      });
    }

    const loadAll = async () => {
      try {
        const [quotRes, dealsRes, productsRes] = await Promise.all([
          axiosGet("/quotations", { limit: 100 }).catch(() => null),
          axiosGet("/deals", { limit: 100 }).catch(() => null),
          axiosGet("/products").catch(() => null),
        ]);
        if (!mounted) return;

        const qRows = Array.isArray(quotRes?.data)
          ? quotRes.data
          : Array.isArray(quotRes?.data?.quotations)
            ? quotRes.data.quotations
            : [];
        const mappedQuotations = qRows.map(mapBackendQuotation);
        setQuotations(mappedQuotations);
        writePageCache("quotations_list_v1", mappedQuotations);

        const dRows = Array.isArray(dealsRes?.data)
          ? dealsRes.data
          : Array.isArray(dealsRes?.data?.deals)
            ? dealsRes.data.deals
            : [];
        setDeals(dRows);

        const pRows = Array.isArray(productsRes?.data)
          ? productsRes.data
          : Array.isArray(productsRes?.data?.products)
            ? productsRes.data.products
            : [];
        setProducts(pRows);

        if (dRows[0]) {
          const firstDeal = dRows[0];
          setForm((prev) => ({
            ...prev,
            dealId: firstDeal.id,
            items: [
              {
                productId: "",
                description: firstDeal.name || "CRM Implementation",
                quantity: 1,
                unitPrice: Number(firstDeal.value || 100000),
                discountAmount: 0,
                taxRate: 18,
              },
            ],
          }));
        }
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

  const visibleQuotations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter(
      (item) =>
        !q ||
        item.quotationNumber.toLowerCase().includes(q) ||
        item.dealName.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.preparedBy.toLowerCase().includes(q)
    );
  }, [quotations, search]);

  const formTotals = useMemo(() => {
    let subtotal = 0;
    let discount = 0;
    let tax = 0;
    form.items.forEach((it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice) || 0;
      const disc = Number(it.discountAmount) || 0;
      const rate = Number(it.taxRate) || 0;
      const gross = qty * price;
      const taxable = Math.max(0, gross - disc);
      subtotal += gross;
      discount += disc;
      tax += taxable * (rate / 100);
    });
    const discountPct = subtotal > 0 ? (discount / subtotal) * 100 : 0;
    return {
      subtotal: Math.round(subtotal),
      discount: Math.round(discount),
      tax: Math.round(tax),
      total: Math.round(subtotal - discount + tax),
      requiresApproval: discountPct > DISCOUNT_APPROVAL_THRESHOLD_PCT,
    };
  }, [form.items]);

  const handleDealSelect = (nextDealId) => {
    const d = deals.find((item) => item.id === nextDealId);
    setForm((p) => ({
      ...p,
      dealId: nextDealId,
      items: d
        ? [
            {
              productId: "",
              description: d.name || "CRM Opportunity",
              quantity: 1,
              unitPrice: Number(d.value || 0),
              discountAmount: 0,
              taxRate: 18,
            },
          ]
        : p.items,
    }));
  };

  const updateItem = (idx, field, val) => {
    setForm((p) => ({
      ...p,
      items: p.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    }));
  };

  const addItem = () => {
    setForm((p) => ({
      ...p,
      items: [
        ...p.items,
        {
          productId: "",
          description: "",
          quantity: 1,
          unitPrice: 0,
          discountAmount: 0,
          taxRate: 18,
        },
      ],
    }));
  };

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    setForm((p) => ({
      ...p,
      items: p.items.filter((_, i) => i !== idx),
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.items.some((it) => !it.description.trim())) {
      showSnackbar("Each line item requires a description.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        dealId: form.dealId || undefined,
        issueDate: form.issueDate,
        validUntil: form.validUntil || undefined,
        terms: form.terms || undefined,
        notes: form.notes || undefined,
        status: formTotals.requiresApproval ? "draft" : form.status,
        items: form.items.map((it) => ({
          productId: it.productId || undefined,
          description: it.description.trim(),
          quantity: Number(it.quantity) || 1,
          unitPrice: Number(it.unitPrice) || 0,
          discountAmount: Number(it.discountAmount) || 0,
          taxRate: Number(it.taxRate) || 0,
        })),
      };
      const res = await axiosPost("/quotations", payload);
      if (res?.data) {
        setQuotations((prev) => [mapBackendQuotation(res.data), ...prev]);
        showSnackbar(
          formTotals.requiresApproval
            ? "Quotation saved as Draft (Approval required for >10% discount)."
            : "Quotation created successfully."
        );
        setOpenNew(false);
      }
    } catch {
      showSnackbar("Unable to create quotation.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    const normalized = nextStatus.toLowerCase();
    const prev = quotations;
    setQuotations((list) =>
      list.map((q) => (q.id === id ? { ...q, status: nextStatus } : q))
    );
    try {
      await axiosPatch(`/quotations/${id}/status`, { status: normalized });
      showSnackbar(`Quotation status updated to ${nextStatus}.`);
    } catch {
      setQuotations(prev);
      showSnackbar("Failed to update quotation status.", "error");
    }
  };

  const handleRevise = async (row) => {
    try {
      const res = await axiosPost(`/quotations/${row.id}/revise`, {});
      if (res?.data) {
        setQuotations((prev) => [mapBackendQuotation(res.data), ...prev]);
        showSnackbar(`Created revision v${res.data.revision}.`);
      }
    } catch {
      showSnackbar("Unable to create revision.", "error");
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailModalRow || !emailTarget.trim()) {
      showSnackbar("Recipient email is required.", "error");
      return;
    }
    try {
      const res = await axiosPost(`/quotations/${emailModalRow.id}/send-email`, {
        email: emailTarget.trim(),
      });
      if (res?.data) {
        const updated = mapBackendQuotation(res.data);
        setQuotations((prev) =>
          prev.map((q) => (q.id === updated.id ? updated : q))
        );
      }
      showSnackbar(`Quotation sent to ${emailTarget.trim()}.`);
      setEmailModalRow(null);
    } catch {
      showSnackbar("Unable to send quotation email.", "error");
    }
  };

  const columns = [
    {
      key: "quotationNumber",
      header: "Quotation",
      render: (row) => (
        <div>
          <p className="font-medium text-[#0F172A]">{row.quotationNumber}</p>
          <span className="inline-block rounded bg-[#EEF6FF] px-1.5 py-0.5 text-[10.5px] text-[#0B63B8]">
            Rev v{row.revision}
          </span>
        </div>
      ),
    },
    {
      key: "dealName",
      header: "Deal & Company",
      render: (row) => (
        <div>
          <p className="font-medium text-[#0F172A]">{row.dealName}</p>
          <p className="text-[11px] text-[#64748B]">
            {row.companyName} · {row.customerName}
          </p>
        </div>
      ),
    },
    {
      key: "totalAmount",
      header: "Total",
      render: (row) => (
        <div>
          <p className="font-medium text-[#0F172A]">{fmtCurrency(row.totalAmount)}</p>
          <p className="text-[10.5px] text-[#64748B]">
            Disc: {fmtCurrency(row.discountAmount)} · Tax: {fmtCurrency(row.taxAmount)}
          </p>
        </div>
      ),
    },
    { key: "validTill", header: "Valid Till" },
    { key: "preparedBy", header: "Prepared By" },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <select
          aria-label={`Status for ${row.quotationNumber}`}
          value={row.status}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[12px] text-[#0F172A] focus:border-[#0B63B8] focus:outline-none cursor-pointer"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {row.status === "Draft" && row.discountPct > DISCOUNT_APPROVAL_THRESHOLD_PCT && (
            <button
              type="button"
              onClick={() => handleStatusChange(row.id, "Sent")}
              className="rounded-md bg-[#D1FAE5] px-2.5 py-1 text-[11px] font-medium text-[#065F46] hover:bg-[#A7F3D0] cursor-pointer"
            >
              Approve
            </button>
          )}
          <button
            type="button"
            title="Download Invoice"
            aria-label="Download Invoice"
            onClick={() => openPrintableDocument(row, "invoice")}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#00213E] text-white hover:bg-[#043D7E] cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M12 18v-6" />
              <path d="m9 15 3 3 3-3" />
            </svg>
          </button>
          <button
            type="button"
            title="Send Email"
            aria-label="Send Email"
            onClick={() => {
              setEmailModalRow(row);
              setEmailTarget(row.recipientEmail || "");
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="quotations" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Quotations & Proposals"
          subtitle="Create commercial quotations with line items, approval workflow, PDF/Invoice download, email sharing, and revisions."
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
              New Quotation
            </Button>
          }
        />

        <section className="crm-card overflow-hidden">
          {loading && visibleQuotations.length === 0 ? (
            <Loader label="Loading quotations..." />
          ) : (
            <DataTable
              columns={columns}
              data={visibleQuotations}
              rowKey="id"
              minWidthClass="min-w-[960px]"
              showToolbar={false}
              showPagination={visibleQuotations.length > 10}
            />
          )}
        </section>
      </div>

      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Prepare Quotation"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-quotation-form" variant="primary" disabled={submitting}>
              {submitting ? "Saving..." : "Create Quotation"}
            </Button>
          </>
        }
      >
        <form id="new-quotation-form" onSubmit={handleCreate} className="space-y-3.5">
          <Dropdown
            variant="light"
            label="Related Deal"
            value={form.dealId}
            onChange={handleDealSelect}
            options={
              deals.length > 0
                ? deals.map((d) => ({
                    label: `${d.name} — ₹${Number(d.value || 0).toLocaleString("en-IN")}`,
                    value: d.id,
                  }))
                : [{ label: "No deals available", value: "" }]
            }
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] text-[#475569]">Issue Date *</label>
              <input
                type="date"
                required
                value={form.issueDate}
                onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#475569]">Valid Until</label>
              <input
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm((p) => ({ ...p, validUntil: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#0F172A]">
                Products / Services *
              </span>
              <button
                type="button"
                onClick={addItem}
                className="text-[12px] font-medium text-[#0B63B8] hover:underline cursor-pointer"
              >
                + Add Item
              </button>
            </div>

            {form.items.map((it, idx) => (
              <div key={idx} className="rounded-xl border border-[#E2E8F0] p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    required
                    list="quotation-products-list"
                    placeholder="Product or service description"
                    value={it.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    className="h-9 flex-1 rounded-lg border border-[#E2E8F0] px-2.5 text-[12.5px]"
                  />
                  {form.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10.5px] text-[#64748B]">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={it.quantity}
                      onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                      className="h-8 w-full rounded-lg border border-[#E2E8F0] px-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] text-[#64748B]">Unit Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={it.unitPrice}
                      onChange={(e) => updateItem(idx, "unitPrice", e.target.value)}
                      className="h-8 w-full rounded-lg border border-[#E2E8F0] px-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] text-[#64748B]">Discount (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={it.discountAmount}
                      onChange={(e) => updateItem(idx, "discountAmount", e.target.value)}
                      className="h-8 w-full rounded-lg border border-[#E2E8F0] px-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] text-[#64748B]">Tax (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={it.taxRate}
                      onChange={(e) => updateItem(idx, "taxRate", e.target.value)}
                      className="h-8 w-full rounded-lg border border-[#E2E8F0] px-2 text-[12px]"
                    />
                  </div>
                </div>
              </div>
            ))}
            <datalist id="quotation-products-list">
              {products.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <div className="rounded-xl bg-[#F0F7FF] p-3 text-[12.5px] text-[#00213E] space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{fmtCurrency(formTotals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span>-{fmtCurrency(formTotals.discount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{fmtCurrency(formTotals.tax)}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-[#BFDBFE] pt-1">
              <span>Total Amount</span>
              <span>{fmtCurrency(formTotals.total)}</span>
            </div>
            {formTotals.requiresApproval && (
              <p className="text-[11px] text-[#B45309] pt-1">
                Discount exceeds 10% — quotation will be saved as Draft for approval.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[12px] text-[#475569]">
              Terms &amp; Conditions
            </label>
            <textarea
              rows={2}
              value={form.terms}
              onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
              className="w-full rounded-xl border border-[#E2E8F0] p-2.5 text-[12.5px]"
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(emailModalRow)}
        onClose={() => setEmailModalRow(null)}
        title={`Email Quotation ${emailModalRow?.quotationNumber || ""}`}
        footer={
          <>
            <Button variant="soft" onClick={() => setEmailModalRow(null)}>
              Cancel
            </Button>
            <Button type="submit" form="email-quotation-form" variant="primary">
              Send Email
            </Button>
          </>
        }
      >
        <form id="email-quotation-form" onSubmit={handleSendEmail} className="space-y-3">
          <div>
            <label className="mb-1 block text-[12.5px] text-[#475569]">
              Recipient Email *
            </label>
            <input
              type="email"
              required
              placeholder="customer@company.com"
              value={emailTarget}
              onChange={(e) => setEmailTarget(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px]"
            />
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
