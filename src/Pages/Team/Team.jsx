"use client";

import React, { useMemo, useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import TeamMetricCards from "@/Pages/Team/TeamMetricCards";
import { TEAM_MEMBERS } from "@/data/crmData";

const ROLE_OPTIONS = ["Admin", "Sales Manager", "Team Leader", "Sales Executive"];

const AVATAR_GRADIENTS = [
  "from-[#334155] to-[#0F172A]",
  "from-[#0B63B8] to-[#022C4E]",
  "from-[#0F766E] to-[#134E4A]",
  "from-[#4338CA] to-[#1E1B4B]",
];

function getAvatarGradient(name = "") {
  const hash = Array.from(name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export default function Team() {
  const [members, setMembers] = useState(TEAM_MEMBERS);
  const [search, setSearch] = useState("");
  const [openAdd, setOpenAdd] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    designation: "Sales Executive",
    department: "Sales",
    team: "Inbound Desk",
    reportsTo: "Priya Nair",
    role: "Sales Executive",
  });

  const stats = useMemo(() => {
    const activeCount = members.filter((m) => m.active).length;
    const canReceiveCount = members.filter((m) => m.active && m.canReceiveLeads).length;
    return {
      totalCount: members.length,
      activeCount,
      canReceiveCount,
    };
  }, [members]);

  const visibleMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.team.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [members, search]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const initials = form.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    setMembers((prev) => [
      ...prev,
      {
        id: `e${prev.length + 1}`,
        name: form.name.trim(),
        initials,
        email: form.email.trim(),
        phone: form.phone || "+91 98201 11099",
        designation: form.designation,
        department: form.department,
        team: form.team,
        reportsTo: form.reportsTo,
        role: form.role,
        openLeads: 0,
        active: true,
        canReceiveLeads: true,
      },
    ]);
    setOpenAdd(false);
    setForm((p) => ({ ...p, name: "", email: "", phone: "" }));
  };

  const toggleActive = (id) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, active: !m.active, canReceiveLeads: !m.active }
          : m
      )
    );
  };

  const handleRoleChange = (id, nextRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m))
    );
  };

  const columns = [
    {
      key: "name",
      header: "Owner",
      headerClassName: "py-3.5 pl-6 pr-3 font-normal",
      cellClassName: "py-4 pl-6 pr-3 align-middle",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
              row.name
            )} text-[11px] font-semibold text-white`}
          >
            {row.initials}
          </span>
          <div className="min-w-0">
            <p className="font-delight text-[13.5px] font-normal leading-snug text-[#0F172A] truncate">
              {row.name}
            </p>
            <p className="font-delight text-[11px] font-normal leading-snug text-[#B8C0CC]">
              {row.id.toUpperCase()}
            </p>
            <p className="font-delight text-[11px] font-normal leading-snug text-[#64748B] truncate">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "designation",
      header: "Designation",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.designation}
        </span>
      ),
    },
    {
      key: "dept",
      header: "Department/Team",
      render: (row) => (
        <div>
          <p className="font-delight text-[13.5px] font-normal leading-snug text-[#0F172A]">
            {row.department}
          </p>
          <p className="font-delight text-[11.5px] font-normal leading-snug text-[#B8C0CC]">
            {row.team}
          </p>
        </div>
      ),
    },
    {
      key: "reportsTo",
      header: "Reports To",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.reportsTo}
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) =>
        row.role === "Admin" || row.role === "Super Admin" ? (
          <span className="inline-flex items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-[12px] font-normal text-[#1D4ED8]">
            {row.role}
          </span>
        ) : (
          <div className="relative inline-flex items-center">
            <select
              aria-label={`Role for ${row.name}`}
              value={row.role}
              onChange={(e) => handleRoleChange(row.id, e.target.value)}
              className="h-8 appearance-none rounded-lg border border-[#E2E8F0] bg-white pl-3 pr-7 font-delight text-[12.5px] font-normal text-[#0F172A] hover:border-[#CBD5E1] focus:border-[#0B63B8] focus:outline-none cursor-pointer"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute right-2.5 text-[#64748B]"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        ),
    },
    {
      key: "openLeads",
      header: "Open Leads",
      render: (row) => (
        <span className="font-delight text-[13.5px] font-normal text-[#0F172A]">
          {row.openLeads}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      headerClassName: "py-3.5 pl-3 pr-6 font-normal",
      cellClassName: "py-4 pl-3 pr-6 align-middle",
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleActive(row.id)}
          title={row.active ? "Click to mark inactive" : "Click to mark active"}
          className={`inline-flex items-center justify-center rounded-md border px-3 py-1 text-[12px] font-normal transition-colors cursor-pointer ${
            row.active
              ? "border-[#A7F3D0] bg-[#E6FAF0] text-[#059669] hover:bg-[#D1FAE5]"
              : "border-[#FECACA] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
          }`}
        >
          {row.active ? "Active" : "Inactive"}
        </button>
      ),
    },
  ];

  return (
    <DashboardShell activeNav="team" searchValue={search} onSearchChange={setSearch}>
      <div className="grid grid-cols-1 gap-4 font-delight">
        <PageHeader
          title="Team & Employees"
          subtitle="Expected revenue = deal value x winning probability."
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={() => setOpenAdd(true)}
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
              Add Employee
            </Button>
          }
        />

        <TeamMetricCards
          totalCount={stats.totalCount}
          activeCount={stats.activeCount}
          canReceiveCount={stats.canReceiveCount}
        />

        <section className="crm-card overflow-hidden">
          <DataTable
            columns={columns}
            data={visibleMembers}
            rowKey="id"
            minWidthClass="min-w-[860px]"
            showToolbar={false}
            showPagination={visibleMembers.length > 10}
          />
        </section>
      </div>

      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title="Add Employee"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-employee-form" variant="primary">
              Save Employee
            </Button>
          </>
        }
      >
        <form id="add-employee-form" onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Full name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Work email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Mobile number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
            />
          </div>
          <Dropdown
            variant="light"
            label="Department"
            value={form.department}
            onChange={(val) => setForm((p) => ({ ...p, department: val }))}
            options={["Sales", "Management", "Operations"]}
          />
          <Dropdown
            variant="light"
            label="Team"
            value={form.team}
            onChange={(val) => setForm((p) => ({ ...p, team: val }))}
            options={["Inbound Desk", "Outbound Enterprise", "Core Leadership"]}
          />
          <Dropdown
            variant="light"
            label="Reporting manager"
            value={form.reportsTo}
            onChange={(val) => setForm((p) => ({ ...p, reportsTo: val }))}
            options={members.map((m) => m.name)}
          />
          <Dropdown
            variant="light"
            label="Role"
            value={form.role}
            onChange={(val) => setForm((p) => ({ ...p, role: val }))}
            options={ROLE_OPTIONS}
          />
        </form>
      </Modal>
    </DashboardShell>
  );
}
