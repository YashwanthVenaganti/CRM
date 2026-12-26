"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell from "@/Components/common/DashboardShell";
import Button from "@/Components/common/Button";
import TotalLeadsCard from "@/Pages/Dashboard/TotalLeadsCard";
import NewLeadsCard from "@/Pages/Dashboard/NewLeadsCard";
import QualifiedLostCard from "@/Pages/Dashboard/QualifiedLostCard";
import LeadSourceCard from "@/Pages/Dashboard/LeadSourceCard";
import ConversionRateCard from "@/Pages/Dashboard/ConversionRateCard";
import LeadTrendCard from "@/Pages/Dashboard/LeadTrendCard";
import FollowUpsCard from "@/Pages/Dashboard/FollowUpsCard";
import PipelineStageCard from "@/Pages/Dashboard/PipelineStageCard";
import RecentActivitiesCard from "@/Pages/Dashboard/RecentActivitiesCard";
import TeamPerformanceCard from "@/Pages/Dashboard/TeamPerformanceCard";
import QuickActionsCard from "@/Pages/Dashboard/QuickActionsCard";

export default function Dashboard() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState("admin");
  const [searchValue, setSearchValue] = useState("");

  const handleQuickAction = (action) => {
    switch (action) {
      case "add-lead":
        router.push("/all-leads");
        break;
      case "pipeline":
        router.push("/pipeline");
        break;
      case "follow-ups":
        router.push("/follow-ups");
        break;
      case "reports":
        router.push("/reports");
        break;
      default:
        break;
    }
  };

  return (
    <DashboardShell
      activeNav={activeNav}
      onNavChange={setActiveNav}
      searchValue={searchValue}
      onSearchChange={setSearchValue}
    >
      <div className="grid grid-cols-1 gap-4 dashboard-hover-cards">
        {/* Page Title & Action Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-3 pt-1">
          <h1 className="font-delight text-[36px] font-normal leading-none tracking-normal text-[#0F172A]">
            Admin Dashboard
          </h1>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="md"
              className="bg-[#00213E] font-delight text-[16px] font-normal leading-none tracking-normal text-white hover:bg-[#00213E]"
              icon={
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-white">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              }
            >
              New Lead
            </Button>

            <Button
              variant="outline"
              size="md"
              className="border-0 bg-[#F6F6F6] font-delight text-[16px] font-normal leading-none tracking-normal text-[#000000] hover:bg-[#00213E] hover:text-white active:bg-[#00213E] active:text-white"
              icon={
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              }
            >
              Export
            </Button>
          </div>
        </div>

        {/* Row 1: Total Leads + New Leads */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-6 h-full">
            <TotalLeadsCard />
          </div>
          <div className="xl:col-span-6 h-full">
            <NewLeadsCard />
          </div>
        </section>

        {/* Row 2: Qualified/Lost + Lead Source Analytics + Conversion Rate */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-4 xl:col-span-3 h-full">
            <QualifiedLostCard />
          </div>
          <div className="md:col-span-8 xl:col-span-6 h-full">
            <LeadSourceCard />
          </div>
          <div className="md:col-span-12 xl:col-span-3 h-full">
            <ConversionRateCard />
          </div>
        </section>

        {/* Row 3: Lead Generation Trend + Follow-Ups */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-7 h-full">
            <LeadTrendCard />
          </div>
          <div className="xl:col-span-5 h-full">
            <FollowUpsCard />
          </div>
        </section>

        {/* Row 4: Pipeline By Stage + Recent Activities */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-6 h-full">
            <PipelineStageCard />
          </div>

          <div className="xl:col-span-6 h-full">
            <RecentActivitiesCard />
          </div>
        </section>

        {/* Row 5: Team Performance */}
        <section className="grid grid-cols-1">
          <TeamPerformanceCard />
        </section>

        {/* Row 6: Quick Actions */}
        <section className="grid grid-cols-1">
          <QuickActionsCard onAction={handleQuickAction} />
        </section>
      </div>
    </DashboardShell>
  );
}
