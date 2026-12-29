"use client";

import React, { useEffect, useMemo, useState } from "react";
import { axiosGet, axiosPost, axiosPatch, axiosPut } from "@/Axios";
import { resolveCurrentUser } from "@/utils/authUser";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import Loader from "@/Components/common/Loader";

const isSuperAdminUser = (user) => {
  const roleName = (user?.role?.name || "").toLowerCase();
  return Boolean(user?.role?.isSystemRole || roleName === "super admin");
};

const isTaskDue = (status, dueAt) => {
  if (status === "Completed" || status === "completed" || !dueAt) return false;
  const d = new Date(dueAt);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  return d <= endOfToday;
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leads, setLeads] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [scopeTab, setScopeTab] = useState("my");
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);

  const [form, setForm] = useState({
    title: "",
    assignedToId: "",
    leadId: "",
    dueDate: "",
    priority: "Medium",
  });

  useEffect(() => {
    let mounted = true;
    const cachedTasks = readPageCache("tasks_list");
    const cachedEmps = readPageCache("tasks_employees");
    const cachedLeads = readPageCache("tasks_leads");
    if (cachedTasks) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        if (Array.isArray(cachedTasks)) {
          setTasks(cachedTasks);
          setLoading(false);
        }
        if (Array.isArray(cachedEmps)) setEmployees(cachedEmps);
        if (Array.isArray(cachedLeads)) setLeads(cachedLeads);
      });
    }

    const fetchData = async () => {
      const user = await resolveCurrentUser();
      if (!mounted) return;
      const superAdmin = isSuperAdminUser(user);
      setCurrentUser(user);
      setIsSuperAdmin(superAdmin);
      if (superAdmin) {
        setScopeTab((prev) => (prev === "my" ? "all" : prev));
      }

      const listParams = { limit: 100 };
      if (!superAdmin && user?.id) {
        listParams.assignedToId = user.id;
      }

      const [tasksRes, usersRes, leadsRes] = await Promise.allSettled([
        axiosGet("/tasks", listParams),
        superAdmin ? axiosGet("/users", { limit: 100 }) : Promise.resolve(null),
        superAdmin ? axiosGet("/leads", { limit: 100 }) : Promise.resolve(null),
      ]);
      if (!mounted) return;
      setLoading(false);

      let mappedTasks = [];
      if (tasksRes.status === "fulfilled") {
        setLoadError("");
        const rows =
          tasksRes.value?.data?.tasks ||
          tasksRes.value?.data?.rows ||
          tasksRes.value?.data;
        if (Array.isArray(rows)) {
          const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
          const scopedTaskRows =
            !superAdmin && user?.id
              ? rows.filter(
                  (t) => (t.assignedToId || t.assignedTo?.id) === user.id
                )
              : rows;
          mappedTasks = scopedTaskRows.map((t) => {
            const assignedToId = t.assignedToId || t.assignedTo?.id || null;
            const completed = t.status === "completed";
            const due = isTaskDue(t.status, t.dueAt);
            const dueObj = t.dueAt ? new Date(t.dueAt) : null;
            return {
              id: t.id,
              title: t.title,
              leadId: t.leadId || "",
              leadCode: t.lead?.leadNumber || t.lead?.leadCode || "",
              leadName: t.lead
                ? `${t.lead.firstName || ""} ${t.lead.lastName || ""}`.trim()
                : "General",
              assignedToId,
              assignedTo: t.assignedTo
                ? `${t.assignedTo.firstName || ""} ${t.assignedTo.lastName || ""}`.trim()
                : "Unassigned",
              dueAt: t.dueAt || null,
              dueDate: dueObj
                ? dueObj.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                  })
                : "—",
              dueTime: dueObj
                ? dueObj
                    .toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })
                    .replace(" ", "")
                : "",
              isOverdue: due,
              priority: cap(t.priority) || "Medium",
              status: completed
                ? "Completed"
                : t.status === "in_progress"
                ? "InProgress"
                : "Active",
              scope:
                user?.id && assignedToId === user.id ? "my" : "team",
            };
          });
        }
      } else {
        const msg =
          tasksRes.reason?.response?.data?.message ||
          "Unable to load tasks. Please check your login or permissions.";
        setLoadError(msg);
        showSnackbar(msg, "error");
      }

      if (usersRes.status === "fulfilled" && usersRes.value) {
        const userRows =
          usersRes.value?.data?.users ||
          usersRes.value?.data?.rows ||
          usersRes.value?.data;
        if (Array.isArray(userRows)) {
          const activeEmps = userRows
            .filter(
              (u) =>
                u.status === "active" &&
                !u.role?.isSystemRole &&
                u.role?.name !== "Super Admin"
            )
            .map((u) => ({
              id: u.id,
              name:
                `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                u.email ||
                "Employee",
              role: u.role?.name || u.designation || "Employee",
            }));
          setEmployees(activeEmps);
          writePageCache("tasks_employees", activeEmps);
          if (activeEmps[0]?.id) {
            setForm((p) => ({ ...p, assignedToId: p.assignedToId || activeEmps[0].id }));
          }
        }
      }

      if (leadsRes.status === "fulfilled" && leadsRes.value) {
        const leadRows =
          leadsRes.value?.data?.leads ||
          leadsRes.value?.data?.rows ||
          leadsRes.value?.data;
        if (Array.isArray(leadRows)) {
          const mappedLeads = leadRows.map((l) => ({
            id: l.id,
            name: `${l.firstName || ""} ${l.lastName || ""}`.trim() || "Lead",
            code: l.leadCode || l.id,
          }));
          setLeads(mappedLeads);
          writePageCache("tasks_leads", mappedLeads);
        }
      }

      setTasks(mappedTasks);
      writePageCache("tasks_list", mappedTasks);
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesScope =
        scopeTab === "all" ||
        (scopeTab === "my" && t.scope === "my") ||
        (scopeTab === "team" && t.scope === "team") ||
        (scopeTab === "overdue" && isTaskDue(t.status, t.dueAt));
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q);
      return matchesScope && matchesQuery;
    });
  }, [tasks, scopeTab, search]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || creating) return;
    const emp = employees.find((m) => m.id === form.assignedToId);
    const lead = leads.find((l) => l.id === form.leadId);
    const dueIso = form.dueDate ? new Date(form.dueDate).toISOString() : null;
    setCreating(true);
    try {
      const res = await axiosPost("/tasks", {
        title: form.title.trim(),
        assignedToId: form.assignedToId || undefined,
        leadId: form.leadId || undefined,
        dueAt: dueIso || undefined,
        priority: (form.priority || "medium").toLowerCase(),
      });
      if (res?.data) {
        const assignedToId = res.data.assignedToId || form.assignedToId || null;
        const due = isTaskDue("pending", dueIso);
        const dueObj = form.dueDate ? new Date(form.dueDate) : null;
        setTasks((prev) => [
          {
            id: res.data.id,
            title: res.data.title,
            leadId: res.data.leadId || "",
            leadCode: lead?.code || "",
            leadName: lead?.name || "General",
            assignedToId,
            assignedTo: emp?.name || "Unassigned",
            dueAt: dueIso,
            dueDate: dueObj
              ? dueObj.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                })
              : "—",
            dueTime: dueObj
              ? dueObj
                  .toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })
                  .replace(" ", "")
              : "",
            isOverdue: due,
            priority: form.priority,
            status: "Active",
            scope:
              currentUser?.id && assignedToId === currentUser.id ? "my" : "team",
          },
          ...prev,
        ]);
        showSnackbar("Task created successfully.", "success");
        setOpenNew(false);
        setForm((p) => ({ ...p, title: "" }));
      }
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to create task.",
        "error"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id, nextStatusLabel) => {
    const statusMap = {
      Active: "pending",
      InProgress: "in_progress",
      Completed: "completed",
    };
    const backendStatus = statusMap[nextStatusLabel] || "pending";
    const prevTasks = tasks;

    const updatedTasks = tasks.map((t) =>
      t.id === id ? { ...t, status: nextStatusLabel } : t
    );
    setTasks(updatedTasks);
    writePageCache("tasks_list", updatedTasks);

    try {
      if (backendStatus === "completed") {
        await axiosPatch(`/tasks/${id}/complete`, {});
      } else {
        await axiosPut(`/tasks/${id}`, { status: backendStatus });
      }
      showSnackbar(`Task marked as ${nextStatusLabel}.`, "success");
    } catch (err) {
      setTasks(prevTasks);
      writePageCache("tasks_list", prevTasks);
      showSnackbar(
        err.response?.data?.message || "Failed to update task status.",
        "error"
      );
    }
  };

  const tabCounts = useMemo(
    () => ({
      my: tasks.filter((t) => t.scope === "my").length,
      team: tasks.filter((t) => t.scope === "team").length,
      overdue: tasks.filter((t) => isTaskDue(t.status, t.dueAt)).length,
      all: tasks.length,
    }),
    [tasks]
  );

  const taskTabs = isSuperAdmin
    ? [
        { value: "team", label: "Team Tasks", count: tabCounts.team },
        { value: "overdue", label: "Overdue", count: tabCounts.overdue },
        { value: "all", label: "All Tasks", count: tabCounts.all },
      ]
    : [
        { value: "my", label: "My Tasks", count: tabCounts.my },
        { value: "overdue", label: "Overdue", count: tabCounts.overdue },
        { value: "all", label: "All Tasks", count: tabCounts.all },
      ];

  const columns = [
    {
      key: "title",
      header: "Task",
      render: (row) => (
        <span
          className={`font-delight text-[13.5px] font-medium ${
            row.status === "Completed"
              ? "line-through text-[#94A3B8]"
              : "text-[#0F172A]"
          }`}
        >
          {row.title}
        </span>
      ),
    },
    {
      key: "leadName",
      header: "Related Lead",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.leadCode || row.leadName}
        </span>
      ),
    },
    {
      key: "assignedTo",
      header: "Assigned To",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.assignedTo}
        </span>
      ),
    },
    {
      key: "dueDate",
      header: "Due",
      render: (row) => (
        <span
          className={`font-delight text-[13px] font-normal whitespace-nowrap ${
            row.isOverdue && row.status !== "Completed"
              ? "text-[#DC2626]"
              : "text-[#0F172A]"
          }`}
        >
          {row.dueDate}
        </span>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <span
          className={`inline-flex items-center justify-center rounded-md border px-3 py-1 text-[11.5px] font-normal ${
            row.priority === "Urgent" || row.priority === "High"
              ? "border-[#FECACA] bg-[#FEE2E2] text-[#DC2626]"
              : row.priority === "Low"
              ? "border-[#BAE6FD] bg-[#E0F2FE] text-[#0284C7]"
              : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
          }`}
        >
          {row.priority}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="relative inline-flex items-center">
          <select
            aria-label={`Status for ${row.title}`}
            value={row.status}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            className={`appearance-none rounded-md border pl-3 pr-7 py-1 text-[11.5px] font-normal transition-opacity hover:opacity-90 focus:outline-none cursor-pointer ${
              row.status === "Completed"
                ? "border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]"
                : row.status === "InProgress"
                ? "border-[#FDE68A] bg-[#FEF9C3] text-[#A16207]"
                : "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
            }`}
          >
            <option value="Active">Active</option>
            <option value="InProgress">InProgress</option>
            <option value="Completed">Completed</option>
          </select>
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute right-2 text-current"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="tasks" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Tasks & Activities"
          subtitle="Plan, manage, and track your campaigns."
          actions={
            isSuperAdmin ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => setOpenNew(true)}
                icon={
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00C853] text-white">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                }
              >
                New Task
              </Button>
            ) : null
          }
        />

        {/* Gradient Tabs Bar */}
        <section
          className="flex h-[60px] items-center gap-2 overflow-x-auto rounded-xl px-2.5 shadow-[0px_4px_55px_0px_#C2C2C240] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{
            background: "linear-gradient(90deg, #0057A4 0%, #00213E 100%)",
          }}
        >
          {taskTabs.map((tab) => {
            const active = scopeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setScopeTab(tab.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 font-delight text-[13px] transition-all cursor-pointer ${
                  active
                    ? "bg-white font-medium text-[#0F172A] shadow-sm"
                    : "bg-transparent font-normal text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                {active ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#D1FAE5] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#059669]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    {String(tab.count).padStart(2, "0")}
                  </span>
                ) : (
                  <span className="inline-flex min-w-[18px] items-center justify-center rounded bg-[#0B63B8] px-1.5 py-0.5 text-[10.5px] font-semibold text-white/90">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {loadError && (
          <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#DC2626]">
            {loadError}
          </div>
        )}

        <section className="crm-card overflow-hidden">
          {loading && tasks.length === 0 ? (
            <Loader label="Loading tasks..." />
          ) : (
            <DataTable
              columns={columns}
              data={visibleTasks}
              rowKey="id"
              showToolbar
              showPagination
            />
          )}
        </section>
      </div>

      <Modal
        open={openNew}
        onClose={() => !creating && setOpenNew(false)}
        title="New task"
        footer={
          <>
            <Button variant="soft" disabled={creating} onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-task-form" variant="primary" disabled={creating}>
              {creating ? "Creating..." : "Create Task"}
            </Button>
          </>
        }
      >
        <form id="new-task-form" onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Task title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="e.g. Share revised quote"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Dropdown
              variant="light"
              label="Assigned to"
              value={form.assignedToId}
              onChange={(val) => setForm((p) => ({ ...p, assignedToId: val }))}
              placeholder="Select employee"
              options={employees.map((m) => ({
                label: `${m.name} (${m.role})`,
                value: m.id,
              }))}
            />
            <Dropdown
              variant="light"
              label="Related lead"
              value={form.leadId}
              onChange={(val) => setForm((p) => ({ ...p, leadId: val }))}
              placeholder="General (no lead)"
              options={[
                { label: "General (no lead)", value: "" },
                ...leads.map((l) => ({
                  label: l.name,
                  value: l.id,
                })),
              ]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">Due date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              />
            </div>
            <Dropdown
              variant="light"
              label="Priority"
              value={form.priority}
              onChange={(val) => setForm((p) => ({ ...p, priority: val }))}
              options={["Low", "Medium", "High", "Urgent"]}
            />
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
