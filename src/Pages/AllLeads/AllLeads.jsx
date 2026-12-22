"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import Button from "@/Components/common/Button";
import SearchField from "@/Components/common/SearchField";
import DataTable from "@/Components/common/DataTable";

const INITIAL_LEADS = [
  {
    id: "LD-1001-1",
    name: "Sneha Reddy",
    initials: "SR",
    avatarBg: "from-[#334155] to-[#0F172A]",
    subtext: "LD-1001 - Verma Constructions",
    phone: "+91 9812300000",
    email: "rahul.verma@example.com",
    source: "Website Enquiry",
    stage: "New",
    temp: "Hot",
    assignedTo: "Unassigned",
    created: "18 Dec 2026",
  },
  {
    id: "LD-1002",
    name: "Pooja Desai",
    initials: "PD",
    avatarBg: "from-[#475569] to-[#1E293B]",
    subtext: "LD-1002 - BrightPath Academy",
    phone: "+91 9819641977",
    email: "pooja.desai@example.com",
    source: "Referral",
    stage: "New",
    temp: "Warm",
    assignedTo: "Assigned",
    created: "16 Dec 2026",
  },
  {
    id: "LD-1003",
    name: "Imran Khan",
    initials: "IK",
    avatarBg: "from-[#1E293B] to-[#020617]",
    subtext: "LD-1003 - Khan Diagnostics",
    phone: "+91 9826983954",
    email: "imran.khan@example.com",
    source: "Phone Enquiry",
    stage: "New",
    temp: "Warm",
    assignedTo: "Assigned",
    created: "14 Dec 2026",
  },
  {
    id: "LD-1001-2",
    name: "Arjun Malhotra",
    initials: "AM",
    avatarBg: "from-[#64748B] to-[#334155]",
    subtext: "LD-1001 - Verma Constructions",
    phone: "+91 9812300000",
    email: "arjun.malhotra@example.com",
    source: "Facebook Ads",
    stage: "New",
    temp: "Hot",
    assignedTo: "Unassigned",
    created: "18 Dec 2026",
  },
  {
    id: "LD-1007",
    name: "Sanjay Patel",
    initials: "SP",
    avatarBg: "from-[#334155] to-[#020617]",
    subtext: "LD-1007 - Patel Motors",
    phone: "+91 9856351862",
    email: "sanjay.patel@example.com",
    source: "Google Ads",
    stage: "New",
    temp: "Hot",
    assignedTo: "Unassigned",
    created: "18 Dec 2026",
  },
];

const STAGES = [
  "All Stages",
  "New",
  "Assigned",
  "Contacted",
  "Qualified",
  "Meeting",
  "Proposal Sent",
];

const LEAD_COLUMNS = [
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
          <p className="font-delight text-[14px] font-normal leading-snug text-[#0F172A]">
            {lead.name}
          </p>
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
        {lead.assignedTo}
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
          className="inline-flex items-center justify-center rounded-md bg-[#CBE5FF] px-3 py-1 font-delight text-[11.5px] font-normal text-[#0F172A] hover:bg-[#B8DAFF] transition-colors cursor-pointer"
        >
          Assign
        </button>
      </div>
    ),
  },
];

const FILTER_OPTIONS = [
  { label: "All Leads", value: "All" },
  { label: "Temp: Hot", value: "Hot" },
  { label: "Temp: Warm", value: "Warm" },
  { label: "Assigned", value: "Assigned" },
  { label: "Unassigned", value: "Unassigned" },
];

export default function AllLeads() {
  const [headerSearch, setHeaderSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedStage, setSelectedStage] = useState("All Stages");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [stageMenuOpen, setStageMenuOpen] = useState(false);
  const [resultsPerPage, setResultsPerPage] = useState("10");
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(2);

  const filteredLeads = useMemo(() => {
    const query = (leadSearch || headerSearch).trim().toLowerCase();
    return INITIAL_LEADS.filter((lead) => {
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
        lead.source.toLowerCase().includes(query);
      return matchesStage && matchesFilter && matchesQuery;
    });
  }, [leadSearch, headerSearch, selectedStage, selectedFilter]);

  const allSelected =
    filteredLeads.length > 0 &&
    filteredLeads.every((lead) => selectedIds.includes(lead.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map((lead) => lead.id));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <DashboardShell
      activeNav="all-leads"
      searchValue={headerSearch}
      onSearchChange={setHeaderSearch}
    >
      <div className="grid grid-cols-1 gap-4 font-delight">
        {/* Top Lead Management Header Card */}
        <section className="crm-card p-5 sm:px-6 sm:py-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] items-center gap-4">
          <div>
            <h1 className="font-delight text-[32px] sm:text-[36px] font-normal leading-none tracking-normal text-[#0F172A]">
              Lead Management
            </h1>
            <p className="mt-2 font-delight text-[13px] font-normal leading-none tracking-normal text-[#A3A3A3]">
              Search, filter, assign and track every enquiry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="md"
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
              className="bg-[#F6F6F6] border-[#E8ECEF] font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A] hover:bg-[#EFEFEF]"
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
              className="bg-[#F6F6F6] border-[#E8ECEF] font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A] hover:bg-[#EFEFEF]"
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              }
            >
              Add Lead
            </Button>
          </div>
        </section>

        {/* Search & All Stages Filter Row */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_230px] gap-4 items-center">
          <SearchField
            value={leadSearch}
            onChange={setLeadSearch}
            placeholder="Search name, ID, Company, Name"
            variant="card"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setStageMenuOpen((prev) => !prev)}
              className="flex h-11 w-full items-center justify-between rounded-[12px] bg-[#00213E] px-4 font-delight text-[13.5px] font-normal text-white shadow-[0px_4px_35px_0px_#D2D2D240] hover:bg-[#002D54] transition-colors cursor-pointer"
            >
              <span>{selectedStage}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00C853] text-white">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>

            {stageMenuOpen && (
              <div className="absolute right-0 z-20 mt-1.5 w-full rounded-[12px] border border-[#EEF2F6] bg-white p-1.5 shadow-lg">
                {STAGES.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => {
                      setSelectedStage(stage);
                      setStageMenuOpen(false);
                    }}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-left font-delight text-[12.5px] transition-colors cursor-pointer ${
                      selectedStage === stage
                        ? "bg-[#00213E] text-white"
                        : "text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        
        <section className="bg-white border border-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] rounded-none overflow-hidden">
          <DataTable
            columns={LEAD_COLUMNS}
            data={filteredLeads}
            rowKey="id"
            minWidthClass="min-w-[960px]"
            selectable
            selectedIds={selectedIds}
            onToggleAll={toggleSelectAll}
            onToggleRow={toggleRow}
            showToolbar
            resultsPerPage={resultsPerPage}
            onResultsPerPageChange={setResultsPerPage}
            filterOptions={FILTER_OPTIONS}
            selectedFilter={selectedFilter}
            onFilterSelect={setSelectedFilter}
            showPagination
            paginationLabel={`Showing 1-${resultsPerPage}`}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        </section>
      </div>
    </DashboardShell>
  );
}
