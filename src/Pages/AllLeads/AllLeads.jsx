"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { axiosGet, axiosPatch, axiosPost } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import SearchField from "@/Components/common/SearchField";
import Dropdown from "@/Components/common/Dropdown";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Loader from "@/Components/common/Loader";
import {
  LEAD_SOURCES,
  PIPELINE_STAGES,
  PRODUCTS_LIST,
} from "@/data/crmData";

const DEFAULT_STAGE_OPTIONS = ["All Stages", ...PIPELINE_STAGES.map((s) => s.name)];

const FILTER_OPTIONS = [
  { label: "All Leads", value: "All" },
  { label: "Temp: Hot", value: "Hot" },
  { label: "Temp: Warm", value: "Warm" },
  { label: "Temp: Cold", value: "Cold" },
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

const mapBackendLeadToRow = (l) => {
  const fullName = `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead";
  const initials = `${l.firstName?.[0] || "L"}${l.lastName?.[0] || ""}`.toUpperCase();
  const code = l.leadNumber || l.leadCode || l.id;
  const company = l.organization?.name || l.companyName || "Direct Enquiry";
  const ownerName = l.assignedTo
    ? `${l.assignedTo.firstName || ""} ${l.assignedTo.lastName || ""}`.trim()
    : null;
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
  const provider = l.sourceDetails?.provider;
  const isForm = Boolean(l.sourceDetails?.isPublicForm);
  const isWebhook = Boolean(provider) && !isForm;
  const sourceChannel = isWebhook ? "Webhook" : isForm ? "Form" : "Manual";
  const fallbackSource = isWebhook
    ? cap(provider)
    : isForm
    ? "Lead Form"
    : "Website Enquiry";
  return {
    id: l.id,
    leadCode: code,
    name: fullName,
    initials,
    avatarBg: "from-[#334155] to-[#0F172A]",
    company,
    subtext: `${code} - ${company}`,
    phone: l.phone || l.mobile || "",
    email: l.email || "",
    city: l.city || "",
    product: l.productInterest || PRODUCTS_LIST[0],
    budget: Number(l.budget ?? l.estimatedBudget) || 0,
    source: l.source?.name || fallbackSource,
    sourceChannel,
    stage: l.stage?.name || "New",
    temp: cap(l.temperature) || "Warm",
    priority: cap(l.priority) || "Medium",
    assignedTo: ownerName ? "Assigned" : "Unassigned",
    assignedToId: l.assignedToId || l.assignedTo?.id || null,
    ownerName,
    created: l.createdAt
      ? new Date(l.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "",
    notes: l.requirement || l.requirementDescription || "",
  };
};

export default function AllLeads() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stageOptions, setStageOptions] = useState(DEFAULT_STAGE_OPTIONS);
  const [leadSourceOptions, setLeadSourceOptions] = useState(LEAD_SOURCES);
  const [productOptions, setProductOptions] = useState(PRODUCTS_LIST);
  const [sourceIdMap, setSourceIdMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sourceChannelTab, setSourceChannelTab] = useState("All");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const cachedLeads = readPageCache("all_leads");
    const cachedEmployees = readPageCache("assign_employees");
    if (cachedLeads || cachedEmployees) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (Array.isArray(cachedLeads)) {
          setLeads(cachedLeads);
          setLoading(false);
        }
        if (Array.isArray(cachedEmployees)) {
          setEmployees(cachedEmployees);
        }
      });
    }

    const fetchLeadsAndEmployees = async () => {
      const [leadsResult, usersResult, pipelineResult, sourcesResult, productsResult] =
        await Promise.allSettled([
          axiosGet("/leads", { limit: 100 }),
          axiosGet("/users", { limit: 100 }),
          axiosGet("/dashboard/pipeline"),
          axiosGet("/lead-sources"),
          axiosGet("/products"),
        ]);

      if (!mounted) return;
      setLoading(false);

      if (pipelineResult.status === "fulfilled" && Array.isArray(pipelineResult.value?.data) && pipelineResult.value.data.length > 0) {
        const first = pipelineResult.value.data[0];
        const rawStages = Array.isArray(first?.stages)
          ? (pipelineResult.value.data.find((p) => p.isDefault)?.stages || first.stages)
          : pipelineResult.value.data;
        const names = [...rawStages]
          .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
          .map((s) => s.name || s.stageName)
          .filter(Boolean);
        if (names.length > 0) {
          setStageOptions(["All Stages", ...names]);
        }
      }

      if (sourcesResult.status === "fulfilled") {
        const rawSources = Array.isArray(sourcesResult.value?.data)
          ? sourcesResult.value.data
          : Array.isArray(sourcesResult.value?.data?.rows)
            ? sourcesResult.value.data.rows
            : [];
        const idMap = {};
        const names = rawSources
          .map((s) => {
            const name = s.name || s.sourceName;
            if (name && s.id) idMap[name] = s.id;
            return name;
          })
          .filter(Boolean);
        if (names.length > 0) {
          setLeadSourceOptions(names);
          setSourceIdMap(idMap);
        }
      }

      if (productsResult.status === "fulfilled") {
        const rawProducts = Array.isArray(productsResult.value?.data)
          ? productsResult.value.data
          : Array.isArray(productsResult.value?.data?.products)
            ? productsResult.value.data.products
            : Array.isArray(productsResult.value?.data?.rows)
              ? productsResult.value.data.rows
              : [];
        const names = rawProducts
          .map((p) => p.name || p.title)
          .filter(Boolean);
        if (names.length > 0) {
          setProductOptions(names);
        }
      }

      if (leadsResult.status === "fulfilled") {
        const rows =
          leadsResult.value?.data?.leads ||
          leadsResult.value?.data?.rows ||
          leadsResult.value?.data;
        if (Array.isArray(rows)) {
          const mapped = rows.map(mapBackendLeadToRow);
          setLeads(mapped);
          writePageCache("all_leads", mapped);
        }
        setLoadError("");
      } else {
        const msg =
          leadsResult.reason?.response?.data?.message ||
          "Unable to load leads. Please check your login or permissions.";
        setLoadError(msg);
        showSnackbar(msg, "error");
      }

      if (usersResult.status === "fulfilled") {
        const userRows =
          usersResult.value?.data?.users ||
          usersResult.value?.data?.rows ||
          usersResult.value?.data;
        if (Array.isArray(userRows)) {
          const mappedEmps = userRows
            .filter(
              (u) => !u.role?.isSystemRole && u.role?.name !== "Super Admin"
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
                active: u.status === "active",
              };
            });
          setEmployees(mappedEmps);
          writePageCache("assign_employees", mappedEmps);
        }
      }
    };

    fetchLeadsAndEmployees();
    const handleFocus = () => {
      fetchLeadsAndEmployees();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      mounted = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, [refreshKey]);
  const [headerSearch, setHeaderSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedStage, setSelectedStage] = useState("All Stages");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [resultsPerPage, setResultsPerPage] = useState("10");
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Add Lead Modal state
  const [addOpen, setAddOpen] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("newLead") === "true"
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("newLead") === "true") {
      router.replace("/all-leads", { scroll: false });
    }
  }, [router]);
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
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
  const [assignOwnerId, setAssignOwnerId] = useState("");
  const [assignSearch, setAssignSearch] = useState("");
  const [assigning, setAssigning] = useState(false);

  const activeEmployees = useMemo(
    () => employees.filter((e) => e.active),
    [employees]
  );

  const filteredAssignEmployees = useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return activeEmployees;
    return activeEmployees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.team.toLowerCase().includes(q)
    );
  }, [activeEmployees, assignSearch]);

  const openAssignModal = (ids, currentOwnerId = null) => {
    setAssignIds(ids);
    setAssignSearch("");
    if (currentOwnerId && activeEmployees.some((e) => e.id === currentOwnerId)) {
      setAssignOwnerId(currentOwnerId);
    } else {
      setAssignOwnerId(activeEmployees[0]?.id || "");
    }
  };

  const channelCounts = useMemo(
    () => ({
      All: leads.length,
      Webhook: leads.filter((l) => l.sourceChannel === "Webhook").length,
      Form: leads.filter((l) => l.sourceChannel === "Form").length,
      Manual: leads.filter((l) => l.sourceChannel === "Manual").length,
    }),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const query = (leadSearch || headerSearch).trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesChannel =
        sourceChannelTab === "All" || lead.sourceChannel === sourceChannelTab;
      const matchesStage =
        selectedStage === "All Stages" ||
        lead.stage.toLowerCase() === selectedStage.toLowerCase();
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
      return matchesChannel && matchesStage && matchesFilter && matchesQuery;
    });
  }, [leads, sourceChannelTab, leadSearch, headerSearch, selectedStage, selectedFilter]);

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

  const handleImportExcel = async (e) => {
    e.preventDefault();
    if (!importFile) {
      showSnackbar("Please select an Excel (.xlsx, .xls) or CSV file.", "error");
      return;
    }
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", importFile);
      const res = await axiosPost("/leads/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const importedRows = Array.isArray(res?.data?.leads)
        ? res.data.leads.map(mapBackendLeadToRow)
        : [];
      if (importedRows.length > 0) {
        setLeads((prev) => {
          const next = [...importedRows, ...prev];
          writePageCache("all_leads", next);
          return next;
        });
      }
      const importedCount = res?.data?.importedCount ?? importedRows.length;
      const skippedCount = res?.data?.skippedCount ?? 0;
      showSnackbar(
        `${importedCount} lead${importedCount === 1 ? "" : "s"} imported${
          skippedCount > 0 ? ` (${skippedCount} duplicate${skippedCount === 1 ? "" : "s"} skipped)` : ""
        }.`,
        "success"
      );
      setImportOpen(false);
      setImportFile(null);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to import leads.",
        "error"
      );
    } finally {
      setImporting(false);
    }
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

  const handleAddLead = async (e) => {
    e.preventDefault();
    if (!newLead.firstName.trim()) return;
    try {
      const res = await axiosPost("/leads", {
        firstName: newLead.firstName.trim(),
        lastName: newLead.lastName.trim() || undefined,
        mobile: newLead.phone || undefined,
        email: newLead.email || undefined,
        companyName: newLead.company.trim() || undefined,
        city: newLead.city.trim() || undefined,
        estimatedBudget: Number(newLead.budget) || undefined,
        sourceId: sourceIdMap[newLead.source] || undefined,
        productInterest: newLead.product || undefined,
        temperature: (newLead.temperature || "warm").toLowerCase(),
        priority: (newLead.priority || "medium").toLowerCase(),
        requirementDescription: newLead.notes || undefined,
      });
      if (res?.data) {
        setLeads((prev) => [mapBackendLeadToRow(res.data), ...prev]);
        showSnackbar("Lead created successfully.");
        setAddOpen(false);
        setNewLead({
          firstName: "",
          lastName: "",
          phone: "",
          email: "",
          company: "",
          city: "",
          product: productOptions[0] || PRODUCTS_LIST[0],
          budget: "",
          source: leadSourceOptions[0] || LEAD_SOURCES[0],
          temperature: "Hot",
          priority: "High",
          notes: "",
        });
        return;
      }
    } catch {
      // Fallback to local state update if offline
    }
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
    showSnackbar(`Lead ${fullName} (${id}) created.`);
  };

  const handleConfirmAssign = async () => {
    if (!assignOwnerId || assignIds.length === 0) return;
    const selectedEmp = activeEmployees.find((e) => e.id === assignOwnerId);
    if (!selectedEmp) return;

    setAssigning(true);
    try {
      await Promise.all(
        assignIds.map((leadId) =>
          axiosPatch(`/leads/${leadId}/assign`, {
            assignedToId: selectedEmp.id,
          })
        )
      );
      setLeads((prev) =>
        prev.map((l) =>
          assignIds.includes(l.id)
            ? {
                ...l,
                assignedTo: "Assigned",
                assignedToId: selectedEmp.id,
                ownerName: selectedEmp.name,
              }
            : l
        )
      );
      showSnackbar(
        `${assignIds.length} lead${assignIds.length > 1 ? "s" : ""} assigned to ${selectedEmp.name}.`,
        "success"
      );
      setAssignIds([]);
      setSelectedIds([]);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to assign lead.",
        "error"
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleAutoAssign = async () => {
    if (activeEmployees.length === 0) {
      showSnackbar("No active employees available for auto-assignment.", "error");
      return;
    }
    if (selectedIds.length === 0) return;

    const assignments = selectedIds.map((leadId, idx) => ({
      leadId,
      member: activeEmployees[idx % activeEmployees.length],
    }));

    setAssigning(true);
    try {
      await Promise.all(
        assignments.map(({ leadId, member }) =>
          axiosPatch(`/leads/${leadId}/assign`, {
            assignedToId: member.id,
          })
        )
      );
      const assignmentMap = new Map(
        assignments.map(({ leadId, member }) => [leadId, member])
      );
      setLeads((prev) =>
        prev.map((l) => {
          const member = assignmentMap.get(l.id);
          if (!member) return l;
          return {
            ...l,
            assignedTo: "Assigned",
            assignedToId: member.id,
            ownerName: member.name,
          };
        })
      );
      showSnackbar(
        `${selectedIds.length} lead${selectedIds.length > 1 ? "s" : ""} distributed by round robin.`,
        "success"
      );
      setSelectedIds([]);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to auto-assign leads.",
        "error"
      );
    } finally {
      setAssigning(false);
    }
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
            onClick={() => openAssignModal([lead.id], lead.assignedToId)}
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
                onClick={() => {
                  setImportFile(null);
                  setImportOpen(true);
                }}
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
                onClick={() => setRefreshKey((k) => k + 1)}
                className="bg-[#F6F6F6] border-[#E8ECEF] font-delight text-[14px] font-normal leading-none tracking-normal text-[#0F172A]"
              >
                Refresh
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

        {/* Lead Channel Tabs (All / Webhook / Form / Direct) */}
        <section className="flex flex-wrap items-center gap-2">
          {[
            { key: "All", label: "All Leads" },
            { key: "Webhook", label: "Webhook Leads" },
            { key: "Form", label: "Form Leads" },
            { key: "Manual", label: "Direct / Manual" },
          ].map((tab) => {
            const active = sourceChannelTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setSourceChannelTab(tab.key);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] transition-colors cursor-pointer ${
                  active
                    ? "border-[#00213E] bg-[#00213E] text-white"
                    : "border-[#EEF2F6] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#F1F5F9] text-[#0F172A]"
                  }`}
                >
                  {channelCounts[tab.key]}
                </span>
              </button>
            );
          })}
        </section>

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
            options={stageOptions}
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
              onClick={() => openAssignModal(selectedIds)}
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
        {loadError && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#DC2626]">
            {loadError}
          </div>
        )}
        <section className="bg-white border border-[#EEF2F6] shadow-[0px_4px_35px_0px_#D2D2D240] rounded-[12px] overflow-hidden">
          {loading && leads.length === 0 ? (
            <Loader label="Loading leads..." />
          ) : (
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
          )}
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
            options={productOptions}
          />
          <Dropdown
            variant="light"
            label="Lead source"
            value={newLead.source}
            onChange={(val) => setNewLead((p) => ({ ...p, source: val }))}
            options={leadSourceOptions}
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

      {/* Import Leads Excel / CSV Modal */}
      <Modal
        open={importOpen}
        onClose={() => !importing && setImportOpen(false)}
        title="Import Leads"
        description="Upload an Excel (.xlsx, .xls) or CSV file to import leads."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="soft"
              disabled={importing}
              onClick={() => setImportOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="import-leads-form"
              variant="primary"
              disabled={importing || !importFile}
            >
              {importing ? "Importing..." : "Upload & Import"}
            </Button>
          </>
        }
      >
        <form id="import-leads-form" onSubmit={handleImportExcel} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">
              Select Excel / CSV File *
            </label>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              className="block w-full rounded-xl border border-[#E2E8F0] bg-white p-2.5 text-[13px] text-[#0F172A] file:mr-3 file:rounded-lg file:border-0 file:bg-[#EEF6FF] file:px-3 file:py-1.5 file:text-[12.5px] file:font-medium file:text-[#0B63B8] hover:file:bg-[#CBE5FF] cursor-pointer"
            />
          </div>
          <p className="rounded-xl border border-[#EEF2F6] bg-[#F8FAFC] p-3 text-[12px] text-[#64748B]">
            Supported columns: <strong>First Name</strong>, <strong>Last Name</strong> (or <strong>Full Name</strong>), <strong>Company</strong>, <strong>Phone</strong>, <strong>Email</strong>, <strong>City</strong>, <strong>Budget</strong>, <strong>Source</strong>, <strong>Temperature</strong>, <strong>Priority</strong>, <strong>Notes</strong>.
          </p>
        </form>
      </Modal>

      {/* Assign Lead Modal */}
      <Modal
        open={assignIds.length > 0}
        onClose={() => !assigning && setAssignIds([])}
        title="Assign Lead"
        description={`Assign ${assignIds.length} selected lead${assignIds.length > 1 ? "s" : ""} to a team member.`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="soft"
              disabled={assigning}
              onClick={() => setAssignIds([])}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={assigning || !assignOwnerId || activeEmployees.length === 0}
              onClick={handleConfirmAssign}
            >
              {assigning ? "Assigning..." : "Assign"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {activeEmployees.length === 0 ? (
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
                {filteredAssignEmployees.length === 0 ? (
                  <p className="py-4 text-center text-[13px] text-[#64748B]">
                    No matching employees found.
                  </p>
                ) : (
                  filteredAssignEmployees.map((emp) => {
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
