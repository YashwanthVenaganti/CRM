"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Dropdown from "@/Components/common/Dropdown";
import { INITIAL_LEADS, PIPELINE_STAGES } from "@/data/crmData";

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

export default function Pipeline() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [search, setSearch] = useState("");
  const [selectedStageTab, setSelectedStageTab] = useState("New");
  const [showAllStages, setShowAllStages] = useState(true);
  const [draggedLeadId, setDraggedLeadId] = useState(null);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q)
    );
  }, [leads, search]);

  const handleMoveStage = (leadId, nextStage) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: nextStage } : l))
    );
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
    ? PIPELINE_STAGES
    : PIPELINE_STAGES.filter((s) => s.name === selectedStageTab);

  return (
    <DashboardShell activeNav="pipeline" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Sales Pipelines"
          subtitle="Drag a card to another stage, or use the Move menu on a card"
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
          {PIPELINE_STAGES.map((stage) => {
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
                            options={PIPELINE_STAGES.map((s) => s.name)}
                            buttonClassName="h-9 rounded-lg px-3 text-[13px] hover:bg-white"
                            buttonStyle={{ border: "0.3px solid #31A1FF" }}
                            menuClassName="border-[0.3px] border-[#31A1FF]"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </DashboardShell>
  );
}
