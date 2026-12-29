"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { axiosGet } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import DashboardShell from "@/Components/common/DashboardShell";
import Button from "@/Components/common/Button";
import Loader from "@/Components/common/Loader";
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
  const [summary, setSummary] = useState(null);
  const [pipelineStages, setPipelineStages] = useState([]);
  const [leadSources, setLeadSources] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [teamRows, setTeamRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const cached = readPageCache("admin_dashboard_v1");
    if (cached && typeof cached === "object") {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (cached.summary) setSummary(cached.summary);
        if (Array.isArray(cached.pipelineStages)) setPipelineStages(cached.pipelineStages);
        if (Array.isArray(cached.leadSources)) setLeadSources(cached.leadSources);
        if (Array.isArray(cached.recentActivities)) setRecentActivities(cached.recentActivities);
        if (Array.isArray(cached.teamRows)) setTeamRows(cached.teamRows);
        setLoading(false);
      });
    }

    const loadDashboard = async () => {
      try {
        const [summaryRes, pipelineRes, sourcesRes, activitiesRes, leadsRes, followUpsRes, usersRes] =
          await Promise.all([
            axiosGet("/dashboard/summary", { scope: "company" }).catch(() => null),
            axiosGet("/dashboard/pipeline").catch(() => null),
            axiosGet("/dashboard/lead-sources").catch(() => null),
            axiosGet("/dashboard/recent-activities").catch(() => null),
            axiosGet("/leads", { limit: 100, page: 1 }).catch(() => null),
            axiosGet("/follow-ups", { limit: 100, page: 1 }).catch(() => null),
            axiosGet("/users", { limit: 100 }).catch(() => null),
          ]);
        if (!mounted) return;

        const followUpRows = Array.isArray(followUpsRes?.data)
          ? followUpsRes.data
          : Array.isArray(followUpsRes?.data?.followUps)
            ? followUpsRes.data.followUps
            : Array.isArray(followUpsRes?.data?.rows)
              ? followUpsRes.data.rows
              : [];

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const tomorrowStart = new Date(todayStart);
        tomorrowStart.setDate(tomorrowStart.getDate() + 1);
        const nowTime = new Date();

        let computedTodayFollowUps = 0;
        let computedOverdueFollowUps = 0;
        followUpRows.forEach((f) => {
          const st = String(f.status || "").toLowerCase();
          if (st === "completed" || st === "cancelled") return;
          const sched = new Date(f.scheduledAt || f.followUpDate || f.dueDate);
          if (Number.isNaN(sched.getTime())) return;
          if (sched >= todayStart && sched < tomorrowStart) {
            computedTodayFollowUps += 1;
          }
          if (sched < nowTime) {
            computedOverdueFollowUps += 1;
          }
        });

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
          const extraPages = await Promise.all(
            Array.from({ length: Math.min(totalLeadPages - 1, 9) }, (_, i) =>
              axiosGet("/leads", { limit: 100, page: i + 2 }).catch(() => null)
            )
          );
          if (!mounted) return;
          extraPages.forEach((pg) => {
            const extraRows = Array.isArray(pg?.data)
              ? pg.data
              : Array.isArray(pg?.data?.leads)
                ? pg.data.leads
                : [];
            leadRows = leadRows.concat(extraRows);
          });
        }

        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
        const computedMonthlyTrend = Array(12).fill(0);
        let computedThisMonth = 0;
        let computedLastMonth = 0;

        leadRows.forEach((l) => {
          const d = new Date(l.createdAt);
          if (Number.isNaN(d.getTime())) return;
          if (d.getFullYear() === currentYear) {
            computedMonthlyTrend[d.getMonth()] += 1;
          }
          if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
            computedThisMonth += 1;
          } else if (
            d.getFullYear() === prevMonthDate.getFullYear() &&
            d.getMonth() === prevMonthDate.getMonth()
          ) {
            computedLastMonth += 1;
          }
        });

        const computedGrowth =
          computedLastMonth > 0
            ? Number(
                (
                  ((computedThisMonth - computedLastMonth) / computedLastMonth) *
                  100
                ).toFixed(1)
              )
            : computedThisMonth > 0
              ? 100
              : 0;

        if (summaryRes?.data) {
          const raw = summaryRes.data;
          const leadsData = raw.leads || {};
          const total = leadsData.total ?? raw.totalLeads ?? leadRows.length;
          const unassigned = leadsData.unassigned ?? raw.unassignedLeads ?? 0;
          setSummary({
            totalLeads: total,
            newLeads: leadsData.new ?? raw.newLeads ?? 0,
            qualifiedLeads: leadsData.qualified ?? raw.qualifiedLeads ?? 0,
            unassignedLeads: unassigned,
            assignedLeads: Math.max(0, total - unassigned),
            lostLeads: leadsData.lost ?? raw.lostLeads ?? 0,
            convertedLeads: leadsData.converted ?? raw.convertedLeads ?? 0,
            conversionRate: leadsData.conversionRate ?? raw.conversionRate ?? 0,
            todayFollowUps:
              followUpRows.length > 0
                ? computedTodayFollowUps
                : (raw.followUps?.today ?? raw.followUps?.pending ?? raw.todayFollowUps ?? 0),
            overdueFollowUps:
              followUpRows.length > 0
                ? computedOverdueFollowUps
                : (raw.followUps?.overdue ?? raw.overdueFollowUps ?? 0),
            thisMonthLeads: leadsData.thisMonth ?? computedThisMonth,
            lastMonthLeads: leadsData.lastMonth ?? computedLastMonth,
            monthlyGrowthPercent:
              leadsData.monthlyGrowthPercent ?? computedGrowth,
            coldLeads: leadsData.cold ?? 0,
            hotLeads: leadsData.hot ?? 0,
            warmLeads: leadsData.warm ?? 0,
            monthlyTrend: Array.isArray(leadsData.monthlyTrend)
              ? leadsData.monthlyTrend
              : computedMonthlyTrend,
          });
        } else if (leadRows.length > 0) {
          const unassigned = leadRows.filter((l) => !l.assignedToId).length;
          setSummary({
            totalLeads: leadRows.length,
            newLeads: leadRows.filter((l) => l.status === "open").length,
            qualifiedLeads: leadRows.filter(
              (l) => l.status === "won" || l.stage?.outcome === "won"
            ).length,
            unassignedLeads: unassigned,
            assignedLeads: Math.max(0, leadRows.length - unassigned),
            lostLeads: leadRows.filter(
              (l) => l.status === "lost" || l.stage?.outcome === "lost"
            ).length,
            convertedLeads: leadRows.filter(
              (l) => l.status === "won" || l.stage?.outcome === "won"
            ).length,
            conversionRate: 0,
            todayFollowUps: computedTodayFollowUps,
            overdueFollowUps: computedOverdueFollowUps,
            thisMonthLeads: computedThisMonth,
            lastMonthLeads: computedLastMonth,
            monthlyGrowthPercent: computedGrowth,
            monthlyTrend: computedMonthlyTrend,
          });
        }
        let resolvedStages = [];
        if (Array.isArray(pipelineRes?.data) && pipelineRes.data.length > 0) {
          const firstItem = pipelineRes.data[0];
          const rawStages = Array.isArray(firstItem?.stages)
            ? (pipelineRes.data.find((p) => p.isDefault)?.stages || firstItem.stages)
            : pipelineRes.data;

          const stageLeadCounts = new Map();
          leadRows.forEach((l) => {
            const sid = l.stageId || l.stage?.id;
            if (sid) {
              stageLeadCounts.set(sid, (stageLeadCounts.get(sid) || 0) + 1);
            }
          });

          const normalizedStages = [...rawStages]
            .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
            .map((s) => {
              const apiCount = Array.isArray(s.leads)
                ? s.leads.length
                : (s.count ?? s.leadCount);
              const count =
                typeof apiCount === "number"
                  ? apiCount
                  : (stageLeadCounts.get(s.id) || 0);
              return {
                id: s.id,
                name: s.name || s.stageName || "Stage",
                key: s.key || "",
                position: Number(s.position ?? 0),
                outcome: s.outcome || "open",
                count,
                color: s.color || null,
              };
            });
          resolvedStages = normalizedStages;
          setPipelineStages(normalizedStages);
        }

        // Compute Team Performance rows per employee
        const userRows = Array.isArray(usersRes?.data)
          ? usersRes.data
          : Array.isArray(usersRes?.data?.users)
            ? usersRes.data.users
            : Array.isArray(usersRes?.data?.rows)
              ? usersRes.data.rows
              : [];

        const empMap = new Map();
        userRows
          .filter((u) => !u.role?.isSystemRole && u.role?.name !== "Super Admin")
          .forEach((u) => {
            const fullName =
              `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
              u.email ||
              "Employee";
            empMap.set(u.id, { id: u.id, name: fullName });
          });

        leadRows.forEach((l) => {
          const emp = l.assignedTo;
          const empId = l.assignedToId || emp?.id;
          if (empId && !empMap.has(empId) && emp) {
            const fullName =
              `${emp.firstName || ""} ${emp.lastName || ""}`.trim() ||
              emp.email ||
              "Employee";
            empMap.set(empId, { id: empId, name: fullName });
          }
        });

        const stageById = new Map(resolvedStages.map((s) => [s.id, s]));
        const openStages = resolvedStages.filter((s) => s.outcome !== "lost");
        const lastOpenStageId = openStages[openStages.length - 1]?.id;
        const qualifiedStage = resolvedStages.find(
          (s) => s.key === "qualified" || s.name.toLowerCase() === "qualified"
        );
        const qualifiedMinPos = qualifiedStage ? qualifiedStage.position : 3;

        const avatarPalette = [
          "from-[#334155] to-[#0F172A]",
          "from-[#475569] to-[#1E293B]",
          "from-[#64748B] to-[#334155]",
          "from-[#1E293B] to-[#020617]",
        ];

        const computedTeamRows = Array.from(empMap.values())
          .map((emp, idx) => {
            const empLeads = leadRows.filter(
              (l) => (l.assignedToId || l.assignedTo?.id) === emp.id
            );
            const assigned = empLeads.length;
            let qualified = 0;
            let won = 0;
            let lost = 0;

            empLeads.forEach((l) => {
              const st = stageById.get(l.stageId || l.stage?.id) || l.stage;
              const outcome = st?.outcome || "open";
              const key = String(st?.key || "").toLowerCase();
              const pos = Number(st?.position ?? 0);

              const isLost =
                l.status === "lost" || outcome === "lost" || key === "closed_lost";
              const isWon =
                l.status === "won" ||
                outcome === "won" ||
                key === "closed_won" ||
                (lastOpenStageId && (l.stageId || l.stage?.id) === lastOpenStageId);

              if (isLost) {
                lost += 1;
              } else if (isWon) {
                won += 1;
                qualified += 1;
              } else if (pos >= qualifiedMinPos) {
                qualified += 1;
              }
            });

            const wonPercent =
              assigned > 0 ? Number(((won / assigned) * 100).toFixed(1)) : 0;
            const initials = emp.name
              .split(/\s+/)
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return {
              id: emp.id,
              name: emp.name,
              initials: initials || "EM",
              avatarBg: avatarPalette[idx % avatarPalette.length],
              assignedCount: assigned,
              assigned: String(assigned).padStart(2, "0"),
              qualified: String(qualified).padStart(2, "0"),
              won: String(won).padStart(2, "0"),
              lost: String(lost),
              wonPercent,
            };
          })
          .sort((a, b) => b.assignedCount - a.assignedCount);

        setTeamRows(computedTeamRows);
        if (Array.isArray(sourcesRes?.data)) setLeadSources(sourcesRes.data);
        if (Array.isArray(activitiesRes?.data)) setRecentActivities(activitiesRes.data);
        writePageCache("admin_dashboard_v1", {
          summary: summaryRes?.data
            ? {
                ...summaryRes.data,
                totalLeads: computedTotalLeads ?? summaryRes.data.totalLeads,
              }
            : null,
          pipelineStages: Array.isArray(pipelineRes?.data) ? pipelineRes.data : [],
          leadSources: Array.isArray(sourcesRes?.data) ? sourcesRes.data : [],
          recentActivities: Array.isArray(activitiesRes?.data) ? activitiesRes.data : [],
          teamRows: computedTeamRows,
        });
      } catch {
        // Keep empty dynamic defaults if unauthenticated or offline
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const handleExportExcel = () => {
    const escapeXml = (val) =>
      String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const buildSheet = (name, headers, rows) => {
      const safeName = escapeXml(name.slice(0, 31));
      const headerRow = `<Row>${headers
        .map(
          (h) =>
            `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
        )
        .join("")}</Row>`;
      const dataRows = rows
        .map(
          (r) =>
            `<Row>${r
              .map((cell) => {
                const isNum = typeof cell === "number" && Number.isFinite(cell);
                return `<Cell><Data ss:Type="${isNum ? "Number" : "String"}">${escapeXml(
                  cell
                )}</Data></Cell>`;
              })
              .join("")}</Row>`
        )
        .join("");
      return `<Worksheet ss:Name="${safeName}"><Table>${headerRow}${dataRows}</Table></Worksheet>`;
    };

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const trendCounts = Array.isArray(summary?.monthlyTrend)
      ? summary.monthlyTrend
      : Array(12).fill(0);

    const summaryRows = [
      ["Total Leads", Number(summary?.totalLeads ?? 0)],
      ["This Month Leads", Number(summary?.thisMonthLeads ?? 0)],
      ["Last Month Leads", Number(summary?.lastMonthLeads ?? 0)],
      ["Monthly Growth (%)", Number(summary?.monthlyGrowthPercent ?? 0)],
      ["Unassigned Leads", Number(summary?.unassignedLeads ?? 0)],
      ["Assigned Leads", Number(summary?.assignedLeads ?? 0)],
      ["Qualified Leads", Number(summary?.qualifiedLeads ?? 0)],
      ["Lost Leads", Number(summary?.lostLeads ?? 0)],
      ["Converted Leads", Number(summary?.convertedLeads ?? 0)],
      ["Conversion Rate (%)", Number(summary?.conversionRate ?? 0)],
      ["Today's Follow-ups", Number(summary?.todayFollowUps ?? 0)],
      ["Overdue Follow-ups", Number(summary?.overdueFollowUps ?? 0)],
    ];

    const sourceRows = leadSources.map((s) => [
      s.name || s.sourceName || "Source",
      Array.isArray(s.leads) ? s.leads.length : Number(s.count ?? s.leadCount ?? 0),
    ]);

    const trendRows = months.map((m, i) => [m, Number(trendCounts[i] ?? 0)]);

    const stageRows = pipelineStages.map((st) => [
      st.name || st.stageName || "Stage",
      Number(st.count ?? 0),
    ]);

    const teamExportRows = teamRows.map((t) => [
      t.name,
      Number(t.assignedCount ?? t.assigned ?? 0),
      Number(t.qualified ?? 0),
      Number(t.won ?? 0),
      Number(t.lost ?? 0),
      `${t.wonPercent ?? 0}%`,
    ]);

    const activityExportRows = recentActivities.slice(0, 6).map((a) => {
      const dt = a.occurredAt || a.createdAt ? new Date(a.occurredAt || a.createdAt) : null;
      return [
        a.title || a.activityType || "Activity",
        a.description || "",
        dt ? dt.toLocaleDateString("en-GB") : "",
        dt ? dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "",
      ];
    });

    const xml =
      `<?xml version="1.0"?>\n` +
      `<?mso-application progid="Excel.Sheet"?>\n` +
      `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n` +
      ` xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n` +
      `<Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>\n` +
      buildSheet("Summary", ["Metric", "Value"], summaryRows) +
      buildSheet("Pipeline By Stage", ["Stage", "Leads"], stageRows) +
      buildSheet("Lead Sources", ["Source", "Leads"], sourceRows) +
      buildSheet("Monthly Trend", ["Month", "Leads"], trendRows) +
      buildSheet(
        "Team Performance",
        ["Employee", "Assigned", "Qualified+", "Won", "Lost", "Won %"],
        teamExportRows
      ) +
      buildSheet(
        "Recent Activities",
        ["Title", "Description", "Date", "Time"],
        activityExportRows
      ) +
      `</Workbook>`;

    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const todayStr = new Date().toISOString().slice(0, 10);
    link.download = `admin-dashboard-${todayStr}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case "add-lead":
        router.push("/all-leads?newLead=true");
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
              onClick={() => router.push("/all-leads?newLead=true")}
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
              onClick={handleExportExcel}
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
        {loading && !summary ? (
          <div className="crm-card p-10">
            <Loader label="Loading dashboard..." />
          </div>
        ) : (
          <>
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-6 h-full">
            <TotalLeadsCard
              totalLeads={summary?.totalLeads}
              monthlyGrowthPercent={summary?.monthlyGrowthPercent}
              coldLeads={summary?.coldLeads}
              hotLeads={summary?.hotLeads}
              warmLeads={summary?.warmLeads}
            />
          </div>
          <div className="xl:col-span-6 h-full">
            <NewLeadsCard
              totalLeads={summary?.totalLeads}
              newLeads={summary?.newLeads}
              unassignedLeads={summary?.unassignedLeads}
              assignedLeads={summary?.assignedLeads}
            />
          </div>
        </section>

        {/* Row 2: Qualified/Lost + Lead Source Analytics + Conversion Rate */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-4 xl:col-span-3 h-full">
            <QualifiedLostCard
              qualifiedLeads={summary?.qualifiedLeads}
              lostLeads={summary?.lostLeads}
              totalLeads={summary?.totalLeads}
            />
          </div>
          <div className="md:col-span-8 xl:col-span-6 h-full">
            <LeadSourceCard sources={leadSources} />
          </div>
          <div className="md:col-span-12 xl:col-span-3 h-full">
            <ConversionRateCard
              conversionRate={summary?.conversionRate}
              convertedLeads={summary?.convertedLeads}
            />
          </div>
        </section>

        {/* Row 3: Lead Generation Trend + Follow-Ups */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-7 h-full">
            <LeadTrendCard monthlyTrend={summary?.monthlyTrend} />
          </div>
          <div className="xl:col-span-5 h-full">
            <FollowUpsCard
              todayCount={summary?.todayFollowUps}
              overdueCount={summary?.overdueFollowUps}
            />
          </div>
        </section>

        {/* Row 4: Pipeline By Stage + Recent Activities */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-6 h-full">
            <PipelineStageCard stages={pipelineStages} />
          </div>

          <div className="xl:col-span-6 h-full">
            <RecentActivitiesCard activities={recentActivities} />
          </div>
        </section>

        {/* Row 5: Team Performance */}
        <section className="grid grid-cols-1">
          <TeamPerformanceCard rows={teamRows} />
        </section>

        {/* Row 6: Quick Actions */}
        <section className="grid grid-cols-1">
          <QuickActionsCard onAction={handleQuickAction} />
        </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
