"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Tabs from "@/Components/common/Tabs";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import { INITIAL_LEADS, INITIAL_TASKS, TEAM_MEMBERS } from "@/data/crmData";

export default function Tasks() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [scopeTab, setScopeTab] = useState("my");
  const [search, setSearch] = useState("");
  const [openNew, setOpenNew] = useState(false);

  const [form, setForm] = useState({
    title: "",
    assignedTo: TEAM_MEMBERS[2].name,
    leadId: INITIAL_LEADS[0].id,
    dueDate: "28 Dec 2026",
    priority: "Medium",
  });

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesScope =
        scopeTab === "all" ||
        (scopeTab === "my" && t.scope === "my") ||
        (scopeTab === "team" && t.scope === "team") ||
        (scopeTab === "overdue" && t.status === "Overdue");
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q);
      return matchesScope && matchesQuery;
    });
  }, [tasks, scopeTab, search]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const lead = INITIAL_LEADS.find((l) => l.id === form.leadId) || INITIAL_LEADS[0];
    setTasks((prev) => [
      {
        id: `TSK-${105 + prev.length}`,
        title: form.title.trim(),
        leadId: lead.id,
        leadName: lead.name,
        assignedTo: form.assignedTo,
        dueDate: form.dueDate,
        priority: form.priority,
        status: "Pending",
        scope: "my",
      },
      ...prev,
    ]);
    setOpenNew(false);
    setForm((p) => ({ ...p, title: "" }));
  };

  const toggleStatus = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "Completed" ? "Pending" : "Completed" }
          : t
      )
    );
  };

  const columns = [
    {
      key: "title",
      header: "Task",
      render: (row) => (
        <span className={row.status === "Completed" ? "line-through text-[#94A3B8]" : "text-[#0F172A]"}>
          {row.title}
        </span>
      ),
    },
    { key: "leadName", header: "Related lead" },
    { key: "assignedTo", header: "Assigned to" },
    { key: "dueDate", header: "Due" },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <span
          className={`inline-flex rounded-md px-2.5 py-1 text-[11.5px] ${
            row.priority === "Urgent" || row.priority === "High"
              ? "bg-[#FEE2E2] text-[#DC2626]"
              : "bg-[#FEF3C7] text-[#B45309]"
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
        <button
          type="button"
          onClick={() => toggleStatus(row.id)}
          className={`rounded-md px-3 py-1 text-[11.5px] transition-colors cursor-pointer ${
            row.status === "Completed"
              ? "bg-[#D1FAE5] text-[#059669]"
              : row.status === "Overdue"
              ? "bg-[#FEE2E2] text-[#DC2626]"
              : "bg-[#EEF6FF] text-[#0B63B8] hover:bg-[#00213E] hover:text-white"
          }`}
        >
          {row.status}
        </button>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="tasks" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Tasks & Activities"
          subtitle="Manage daily sales tasks, handoffs, and deadlines"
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
              New task
            </Button>
          }
        />

        <div>
          <Tabs
            variant="dark"
            className="w-full"
            value={scopeTab}
            onChange={setScopeTab}
            options={[
              { value: "my", label: "My tasks" },
              { value: "team", label: "Team tasks" },
              { value: "overdue", label: "Overdue" },
              { value: "all", label: "All tasks" },
            ]}
          />
        </div>

        <section className="crm-card overflow-hidden">
          <DataTable
            columns={columns}
            data={visibleTasks}
            rowKey="id"
            showToolbar
            showPagination
          />
        </section>
      </div>

      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="New task"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenNew(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-task-form" variant="primary">
              Create Task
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
              value={form.assignedTo}
              onChange={(val) => setForm((p) => ({ ...p, assignedTo: val }))}
              options={TEAM_MEMBERS.filter((m) => m.active).map((m) => m.name)}
            />
            <Dropdown
              variant="light"
              label="Related lead"
              value={form.leadId}
              onChange={(val) => setForm((p) => ({ ...p, leadId: val }))}
              options={INITIAL_LEADS.map((l) => ({
                label: `${l.name} (${l.id})`,
                value: l.id,
              }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] text-[#475569]">Due date</label>
              <input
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
