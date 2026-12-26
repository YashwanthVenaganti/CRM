"use client";

import React, { useState } from "react";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import { INITIAL_ROLES } from "@/data/crmData";

const MODULES = [
  "Dashboard",
  "Leads",
  "Pipeline",
  "Follow-ups",
  "Tasks",
  "Deals",
  "Quotations",
  "Team",
  "Roles",
  "Settings",
];

const ACTIONS = [
  "View",
  "Add",
  "Edit",
  "Delete",
  "Assign",
  "Reassign",
  "Import",
  "Export",
  "Approve",
  "Download",
];

const VISIBILITY_OPTIONS = [
  { label: "All Company Records", value: "All company records" },
  { label: "Team Records", value: "Team records" },
  { label: "Self Assigned Only", value: "Self-assigned only" },
];

const ROLE_META = {
  "role-admin": {
    leadMember: "Pooja Desai",
    description: "User management, lead management and configurations",
  },
  "role-tl": {
    leadMember: "Priya Nair",
    description: "Team lead assignment, follow-ups and pipeline supervision",
  },
  "role-exec": {
    leadMember: "Rohan Verma",
    description: "Assigned lead handling, quotations and daily follow-ups",
  },
};

export default function Roles() {
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState(INITIAL_ROLES[0].id);
  const [openCreate, setOpenCreate] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [copyFrom, setCopyFrom] = useState(INITIAL_ROLES[0].id);

  const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
  const activeMeta = ROLE_META[activeRole?.id] || {
    leadMember: `${activeRole?.membersCount ?? 0} Members`,
    description: "Configure record visibility and module actions for this role.",
  };

  const togglePerm = (mod, act) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== activeRole.id) return r;
        const current = r.permissions[mod] || [];
        const next = current.includes(act)
          ? current.filter((a) => a !== act)
          : [...current, act];
        return { ...r, permissions: { ...r.permissions, [mod]: next } };
      })
    );
  };

  const handleVisibilityChange = (val) => {
    setRoles((prev) =>
      prev.map((r) => (r.id === activeRole.id ? { ...r, visibility: val } : r))
    );
  };

  const handleDeleteRole = () => {
    if (roles.length <= 1) return;
    const remaining = roles.filter((r) => r.id !== activeRole.id);
    setRoles(remaining);
    setSelectedRoleId(remaining[0].id);
  };

  const handleCreateRole = (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    const template = roles.find((r) => r.id === copyFrom) || roles[0];
    const id = `role-${Date.now()}`;
    setRoles((prev) => [
      ...prev,
      {
        id,
        name: newRoleName.trim(),
        visibility: template.visibility,
        membersCount: 0,
        permissions: JSON.parse(JSON.stringify(template.permissions)),
      },
    ]);
    setSelectedRoleId(id);
    setNewRoleName("");
    setOpenCreate(false);
  };

  return (
    <DashboardShell activeNav="roles">
      <div className="grid grid-cols-1 gap-4 font-delight">
        {/* 1. Header Card */}
        <PageHeader
          title="Roles & Permissions"
          subtitle="Changes apply immediately to everyone with the role."
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={() => setOpenCreate(true)}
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
              Create Role
            </Button>
          }
        />

        {/* 2. Dark Blue Horizontal Role Tabs Bar */}
        <section className="rounded-xl bg-gradient-to-r from-[#0255A5] via-[#013972] to-[#011B38] px-3 py-2.5 shadow-[0px_4px_35px_0px_#D2D2D240]">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {roles.map((r) => {
              const selected = r.id === activeRole.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                    setSelectedRoleId(r.id);
                  }}
                  className={`flex shrink-0 items-center gap-2.5 rounded-lg px-4 py-2 text-[13px] transition-all cursor-pointer ${
                    selected
                      ? "bg-white font-medium text-[#0F172A] shadow-sm"
                      : "bg-transparent font-normal text-[#93C5FD]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{r.name}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      selected
                        ? "bg-[#E6FAF0] text-[#059669]"
                        : "bg-[#0B63B8]/50 text-[#93C5FD]"
                    }`}
                  >
                    {selected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00C853]" />
                    )}
                    {String(r.membersCount).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Selected Role Info Card */}
        <section className="crm-card flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[20px] font-normal leading-none text-[#0F172A]">
                {activeRole.name}
              </h2>
              <span
                style={{
                  background: "linear-gradient(90deg, #006FD0 0%, #011425 100%)",
                }}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-normal text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#00E26D]" />
                {activeMeta.leadMember}
              </span>
            </div>
            <p className="mt-2 text-[12.5px] font-normal text-[#B8C0CC]">
              {activeMeta.description}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDeleteRole}
            disabled={roles.length <= 1}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-[12.5px] font-normal text-[#0F172A] hover:border-[#FECACA] hover:bg-[#FEE2E2] hover:text-[#DC2626] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
            Delete Role
          </button>
        </section>

        {/* 4. Record Visibility Segmented Tabs */}
        <div>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#EEF2F6] bg-white p-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            {VISIBILITY_OPTIONS.map((opt) => {
              const active = activeRole.visibility === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleVisibilityChange(opt.value)}
                  className={`rounded-lg px-4 py-2 text-[12.5px] font-normal transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#012247] to-[#0066CC] text-white shadow-sm"
                      : "bg-transparent text-[#CBD5E1] hover:text-[#475569]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Permission Matrix Table */}
        <section className="crm-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="bg-[#EEF6FF] border-b border-[#E2EEFC] text-[13px] font-normal text-[#0F172A]">
                  <th className="py-3.5 pl-6 pr-4 font-normal">Module</th>
                  {ACTIONS.map((a) => (
                    <th key={a} className="py-3.5 px-3 text-center font-normal">
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {MODULES.map((mod) => {
                  const granted = activeRole.permissions[mod] || [];
                  return (
                    <tr
                      key={mod}
                      className="border-b border-[#EEF2F6] last:border-b-0 hover:bg-[#F8FAFC]/80 transition-colors"
                    >
                      <td className="py-4 pl-6 pr-4 text-[13.5px] font-normal text-[#0F172A]">
                        {mod}
                      </td>
                      {ACTIONS.map((act) => {
                        const checked = granted.includes(act);
                        return (
                          <td key={act} className="py-4 px-3 text-center">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              aria-label={`${mod} ${act}`}
                              onClick={() => togglePerm(mod, act)}
                              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full transition-all cursor-pointer ${
                                checked
                                  ? "bg-[#0073E6] text-white shadow-sm hover:bg-[#005BB5]"
                                  : "border border-[#CBD5E1] bg-white hover:border-[#0073E6]"
                              }`}
                            >
                              {checked && (
                                <svg
                                  width="12"
                                  height="12"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Create Role"
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="soft" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-role-form" variant="primary">
              Create Role
            </Button>
          </>
        }
      >
        <form id="create-role-form" onSubmit={handleCreateRole} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Role name *</label>
            <input
              required
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2E8F0] px-3 text-[13px] focus:border-[#0B63B8] focus:outline-none"
              placeholder="e.g. Regional Manager"
            />
          </div>
          <Dropdown
            variant="light"
            label="Copy permissions from"
            value={copyFrom}
            onChange={setCopyFrom}
            options={roles.map((r) => ({ label: r.name, value: r.id }))}
          />
        </form>
      </Modal>
    </DashboardShell>
  );
}
