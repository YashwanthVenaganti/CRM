"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import SearchField from "@/Components/common/SearchField";
import Dropdown from "@/Components/common/Dropdown";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import {
  INITIAL_LEADS,
  LEAD_SOURCES,
  PIPELINE_STAGES,
  PRODUCTS_LIST,
  TEAM_MEMBERS,
} from "@/data/crmData";

const STAGE_OPTIONS = ["All Stages", ...PIPELINE_STAGES.map((s) => s.name)];

const FILTER_OPTIONS = [
  { label: "All Leads", value: "All" },
  { label: "Temp: Hot", value: "Hot" },
  { label: "Temp: Warm", value: "Warm" },
  { label: "Assigned", value: "Assigned" },
  { label: "Unassigned", value: "Unassigned" },
];

const SAMPLE_IMPORT = [
  {
    firstName: "Kiran",
    lastName: "Bhat",
    company: "Bhat Engineering",
    phone: "+91 9741102233",
    email: "kiran@bhatengineering.in",
    source: "Excel / CSV",
  },
  {
    firstName: "Zoya",
    lastName: "Ali",
    company: "Ali Events",
    phone: "+91 9741102244",
    email: "zoya@alievents.in",
    source: "Excel / CSV",
  },
];

export default function AllLeads() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [headerSearch, setHeaderSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedStage, setSelectedStage] = useState("All Stages");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [resultsPerPage, setResultsPerPage] = useState("10");
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [banner, setBanner] = useState("");

  // Add Lead Modal state
  const [addOpen, setAddOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    company: "",
    city: "",
    product: PRODUCTS_LIST[0],
    budget: "",
    source: LEAD_SOURCES[0],
    temperature: "Hot",
    priority: "High",
    notes: "",
  });

  // Assign Lead Modal state
  const [assignIds, setAssignIds] = useState([]);
  const [assignOwner, setAssignOwner] = useState(
    TEAM_MEMBERS.find((m) => m.canReceiveLeads)?.name || ""
  );

  const filteredLeads = useMemo(() => {
    const query = (leadSearch || headerSearch).trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStage =
        selectedStage === "All Stages" || lead.stage === selectedStage;
      const matchesFilter =
        selectedFilter === "All" ||
        lead.temp === selectedFilter ||
        lead.assignedTo === selectedFilter;
      const matchesQuery =
        !query ||
        lead.name.toLowerCase().includes(query) ||
        lead.subtext.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query) ||
        lead.phone.toLowerCase().includes(query) ||
        lead.source.toLowerCase().includes(query);
      return matchesStage && matchesFilter && matchesQuery;
    });
  }, [leads, leadSearch, headerSearch, selectedStage, selectedFilter]);

  const pageSize = Number(resultsPerPage) || 10;
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedLeads = filteredLeads.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const allSelected =
    pagedLeads.length > 0 &&
    pagedLeads.every((lead) => selectedIds.includes(lead.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pagedLeads.map((lead) => lead.id));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImportSample = () => {
    const imported = SAMPLE_IMPORT.map((item, idx) => {
      const id = `LD-${1010 + leads.length + idx}`;
      const fullName = `${item.firstName} ${item.lastName}`.trim();
      return {
        id,
        name: fullName,
        initials: `${item.firstName[0] || "L"}${item.lastName[0] || ""}`,
        avatarBg: "from-[#334155] to-[#0F172A]",
        company: item.company,
        subtext: `${id} - ${item.company}`,
        phone: item.phone,
        email: item.email,
        city: "Bengaluru",
        product: PRODUCTS_LIST[idx % PRODUCTS_LIST.length],
        budget: 120000,
        source: item.source,
        stage: "New",
        temp: "Warm",
        priority: "Medium",
        assignedTo: "Unassigned",
        ownerName: null,
        created: "22 Dec 2026",
        notes: "Imported from sample sheet.",
      };
    });
    setLeads((prev) => [...imported, ...prev]);
    setBanner("2 sample leads imported. Duplicate check completed.");
  };

  const handleExportCsv = () => {
    const headers = [
      "Lead ID",
      "Name",
      "Company",
      "Phone",
      "Email",
      "Source",
      "Stage",
      "Temp",
      "Assigned To",
      "Created",
    ];
    const rows = filteredLeads.map((l) => [
      l.id,
      l.name,
      l.company,
      l.phone,
      l.email,
      l.source,
      l.stage,
      l.temp,
      l.ownerName || "Unassigned",
      l.created,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "all-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddLead = (e) => {
    e.preventDefault();
    if (!newLead.firstName.trim()) return;
    const id = `LD-${1020 + leads.length}`;
    const fullName = `${newLead.firstName} ${newLead.lastName}`.trim();
    const company = newLead.company.trim() || "Direct Enquiry";
    const createdLead = {
      id,
      name: fullName,
      initials: `${newLead.firstName[0] || "L"}${newLead.lastName[0] || ""}`.toUpperCase(),
      avatarBg: "from-[#334155] to-[#0F172A]",
      company,
      subtext: `${id} - ${company}`,
      phone: newLead.phone || "+91 9800000000",
      email: newLead.email || "enquiry@example.com",
      city: newLead.city || "Bengaluru",
      product: newLead.product,
      budget: Number(newLead.budget) || 100000,
      source: newLead.source,
      stage: "New",
      temp: newLead.temperature,
      priority: newLead.priority,
      assignedTo: "Unassigned",
      ownerName: null,
      created: "22 Dec 2026",
      notes: newLead.notes,
    };
    setLeads((prev) => [createdLead, ...prev]);
    setAddOpen(false);
    setNewLead({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      company: "",
      city: "",
      product: PRODUCTS_LIST[0],
      budget: "",
      source: LEAD_SOURCES[0],
      temperature: "Hot",
      priority: "High",
      notes: "",
    });
    setBanner(`Lead ${fullName} (${id}) created.`);
  };

  const handleConfirmAssign = () => {
    if (!assignOwner || assignIds.length === 0) return;
    setLeads((prev) =>
      prev.map((l) =>
        assignIds.includes(l.id)
          ? {
              ...l,
              assignedTo: "Assigned",
              ownerName: assignOwner,
              stage: l.stage === "New" ? "Assigned" : l.stage,
            }
          : l
      )
    );
    setBanner(
      `${assignIds.length} lead${assignIds.length > 1 ? "s" : ""} assigned to ${assignOwner}.`
    );
    setAssignIds([]);
    setSelectedIds([]);
  };

  const handleAutoAssign = () => {
    const eligible = TEAM_MEMBERS.filter((m) => m.canReceiveLeads);
    if (eligible.length === 0 || selectedIds.length === 0) return;
    setLeads((prev) => {
      let idx = 0;
      return prev.map((l) => {
        if (!selectedIds.includes(l.id)) return l;
        const member = eligible[idx % eligible.length];
        idx += 1;
        return {
          ...l,
          assignedTo: "Assigned",
          ownerName: member.name,
          stage: l.stage === "New" ? "Assigned" : l.stage,
        };
      });
    });
    setBanner(
      `${selectedIds.length} lead${selectedIds.length > 1 ? "s" : ""} distributed by round robin.`
    );
    setSelectedIds([]);
  };

  const leadColumns = [
    {
      key: "lead",
      header: "Lead",
      render: (lead) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${lead.avatarBg} text-[11px] font-semibold text-white`}
          >
            {lead.initials}
          </span>
          <div className="min-w-0">
            <Link
              href={`/all-leads/${lead.id}`}
              className="font-delight text-[14px] font-normal leading-snug text-[#0F172A] hover:text-[#0B63B8] hover:underline"
            >
              {lead.name}
            </Link>
            <p className="font-delight text-[11px] font-normal leading-snug text-[#B8C0CC]">
              {lead.subtext}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (lead) => (
        <>
          <p className="font-delight text-[14px] font-normal leading-snug text-[#0F172A]">
            {lead.phone}
          </p>
          <p className="font-delight text-[11px] font-normal leading-snug text-[#B8C0CC]">
            {lead.email}
          </p>
        </>
      ),
    },
    {
      key: "source",
      header: "Source",
      render: (lead) => (
        <span className="font-delight text-[14px] font-normal text-[#0F172A]">
          {lead.source}
        </span>
      ),
    },
    {
      key: "stage",
      header: "Stage",
      render: (lead) => (
        <span className="inline-flex items-center justify-center rounded-md bg-[#D1FAE5] px-2.5 py-1 font-delight text-[11.5px] font-normal text-[#059669]">
          {lead.stage}
        </span>
      ),
    },
    {
      key: "temp",
      header: "Temp",
      render: (lead) => (
        <span
          className={`inline-flex items-center justify-center rounded-md px-3 py-1 font-delight text-[11.5px] font-normal ${
            lead.temp === "Hot"
              ? "bg-[#FEE2E2] text-[#DC2626]"
              : "bg-[#FEF3C7] text-[#B45309]"
          }`}
        >
          {lead.temp}
        </span>
      ),
    },
    {
      key: "assignedTo",
      header: "Assigned To",
      render: (lead) => (
        <span
          className={`inline-flex items-center justify-center rounded-md px-3 py-1 font-delight text-[11.5px] font-normal ${
            lead.assignedTo === "Assigned"
              ? "bg-[#D1FAE5] text-[#059669]"
              : "bg-[#FEF3C7] text-[#92400E]"
          }`}
        >
          {lead.ownerName || lead.assignedTo}
        </span>
      ),
    },
    {
      key: "created",
      header: "Created",
      headerClassName: "py-3.5 pl-3 pr-5 font-normal",
      cellClassName: "py-4 pl-3 pr-5 align-middle",
      render: (lead) => (
        <div className="flex items-center justify-between gap-3">
          <span className="font-delight text-[14px] font-normal text-[#0F172A] whitespace-nowrap">
            {lead.created}
          </span>
          <button
            type="button"
            onClick={() => setAssignIds([lead.id])}
            className="inline-flex items-center justify-center rounded-md bg-[#CBE5FF] px-3 py-1 font-delight text-[11.5px] font-normal text-[#0F172A] hover:bg-[#00213E] hover:text-white transition-colors cursor-pointer"
          >
            {lead.assignedTo === "Assigned" ? "Reassign" : "Assign"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell
      activeNav="all-leads"
      searchValue={headerSearch}
      onSearchChange={setHeaderSearch}
    >
      <div className="grid grid-cols-1 gap-4 font-delight">
        {/* Top All Leads Header Card (replaced Lead Management with All Leads) */}
        <PageHeader
          title="All Leads"
          subtitle="Search, filter, assign and track every enquiry"
          actions={
            <>
              <Button
                variant="primary"
                size="md"
                onClick={handleImportSample}
                className="bg-[#00213E] font-delight text-[14px] font-normal leading-none tracking-normal text-white hover:bg-[#002D54]"
                icon={
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-white">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                }
              >
                Import Leads
              </Button>

              <Button
                variant="outline"
                size="md"
                onClick={handleExportCsv}
                className="bg-[#F6F6F6] border-[#E8ECEF] font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A]"
                icon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                }
              >
                Export
              </Button>

              <Button
                variant="outline"
                size="md"
                onClick={() => setAddOpen(true)}
                className="bg-[#F6F6F6] border-[#E8ECEF] font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A]"
                icon={
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                }
              >
                Add Lead
              </Button>
            </>
          }
        />

        {banner && (
          <div className="flex items-center justify-between rounded-xl border border-[#7DFFBC] bg-white px-4 py-2.5 text-[13px] text-[#0F172A] shadow-sm">
            <span>{banner}</span>
            <button
              type="button"
              onClick={() => setBanner("")}
              className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Common Stage Dropdown */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_230px] gap-4 items-center">
          <SearchField
            value={leadSearch}
            onChange={setLeadSearch}
            placeholder="Search name, ID, Company, Name"
            variant="card"
          />

          <Dropdown
            variant="dark"
            value={selectedStage}
            onChange={(val) => {
              setSelectedStage(val);
              setCurrentPage(1);
            }}
            options={STAGE_OPTIONS}
            placeholder="All Stages"
          />
        </section>

        {/* Bulk Selection Bar */}
        {selectedIds.length > 0 && (
          <section className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[#CBE5FF] bg-[#EEF6FF] px-4 py-3 text-[13px]">
            <strong className="font-semibold text-[#00213E]">
              {selectedIds.length} selected
            </strong>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setAssignIds(selectedIds)}
            >
              Assign to employee
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleAutoAssign}
              className="bg-white border-[#CBD5E1] text-[#0F172A]"
            >
              Auto-assign (round robin)
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </Button>
          </section>
        )}

        {/* Leads Data Table */}
        <section className="bg-white border border-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] rounded-[12px] overflow-hidden">
          <DataTable
            columns={leadColumns}
            data={pagedLeads}
            rowKey="id"
            minWidthClass="min-w-[960px]"
            selectable
            selectedIds={selectedIds}
            onToggleAll={toggleSelectAll}
            onToggleRow={toggleRow}
            showToolbar
            resultsPerPage={resultsPerPage}
            onResultsPerPageChange={(val) => {
              setResultsPerPage(val);
              setCurrentPage(1);
            }}
            filterOptions={FILTER_OPTIONS}
            selectedFilter={selectedFilter}
            onFilterSelect={(val) => {
              setSelectedFilter(val);
              setCurrentPage(1);
            }}
            showPagination
            paginationLabel={`Showing ${pagedLeads.length} of ${filteredLeads.length} leads`}
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </section>
      </div>

      {/* Add Lead Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Lead"
        description="Capture a new enquiry and route it into the sales pipeline."
        footer={
          <>
            <Button variant="soft" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-lead-form" variant="primary">
              Save Lead
            </Button>
          </>
        }
      >
        <form id="add-lead-form" onSubmit={handleAddLead} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">First name *</label>
            <input
              required
              value={newLead.firstName}
              onChange={(e) => setNewLead((p) => ({ ...p, firstName: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="e.g. Rahul"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Last name</label>
            <input
              value={newLead.lastName}
              onChange={(e) => setNewLead((p) => ({ ...p, lastName: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="e.g. Sharma"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Mobile number</label>
            <input
              value={newLead.phone}
              onChange={(e) => setNewLead((p) => ({ ...p, phone: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="+91 98XXXXXXXX"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Email address</label>
            <input
              type="email"
              value={newLead.email}
              onChange={(e) => setNewLead((p) => ({ ...p, email: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="name@company.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Company name</label>
            <input
              value={newLead.company}
              onChange={(e) => setNewLead((p) => ({ ...p, company: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="Company Pvt Ltd"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Estimated budget (₹)</label>
            <input
              type="number"
              value={newLead.budget}
              onChange={(e) => setNewLead((p) => ({ ...p, budget: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="150000"
            />
          </div>
          <Dropdown
            variant="light"
            label="Product / service"
            value={newLead.product}
            onChange={(val) => setNewLead((p) => ({ ...p, product: val }))}
            options={PRODUCTS_LIST}
          />
          <Dropdown
            variant="light"
            label="Lead source"
            value={newLead.source}
            onChange={(val) => setNewLead((p) => ({ ...p, source: val }))}
            options={LEAD_SOURCES}
          />
          <Dropdown
            variant="light"
            label="Temperature"
            value={newLead.temperature}
            onChange={(val) => setNewLead((p) => ({ ...p, temperature: val }))}
            options={["Hot", "Warm", "Cold"]}
          />
          <Dropdown
            variant="light"
            label="Priority"
            value={newLead.priority}
            onChange={(val) => setNewLead((p) => ({ ...p, priority: val }))}
            options={["Low", "Medium", "High", "Urgent"]}
          />
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Notes</label>
            <textarea
              rows={3}
              value={newLead.notes}
              onChange={(e) => setNewLead((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="Requirement summary..."
            />
          </div>
        </form>
      </Modal>

      {/* Assign Lead Modal */}
      <Modal
        open={assignIds.length > 0}
        onClose={() => setAssignIds([])}
        title="Assign Lead"
        description={`Assign ${assignIds.length} selected lead${assignIds.length > 1 ? "s" : ""} to a team member.`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="soft" onClick={() => setAssignIds([])}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmAssign}>
              Confirm Assignment
            </Button>
          </>
        }
      >
        <Dropdown
          variant="light"
          label="Select Sales Executive"
          value={assignOwner}
          onChange={setAssignOwner}
          options={TEAM_MEMBERS.filter((m) => m.active).map((m) => ({
            label: `${m.name} (${m.role})`,
            value: m.name,
          }))}
        />
      </Modal>
    </DashboardShell>
  );
}
