"use client";

import React, { useEffect, useMemo, useState } from "react";
import { axiosGet, axiosPatch, axiosPost } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import DataTable from "@/Components/common/DataTable";
import Modal from "@/Components/common/Modal";
import Dropdown from "@/Components/common/Dropdown";
import Loader from "@/Components/common/Loader";
import TeamMetricCards from "@/Pages/Team/TeamMetricCards";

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
  const [members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    designation: "Sales Executive",
    department: "Sales",
    team: "Inbound Desk",
    reportsTo: "",
    roleId: "",
  });

  useEffect(() => {
    let mounted = true;
    const cachedMembers = readPageCache("team_members");
    const cachedRoles = readPageCache("team_roles");
    if (Array.isArray(cachedMembers)) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        setMembers(cachedMembers);
        if (Array.isArray(cachedRoles)) {
          const assignableCachedRoles = cachedRoles.filter(
            (r) =>
              !r.isSystemRole &&
              r.name?.trim().toLowerCase() !== "super admin"
          );
          setRoles(assignableCachedRoles);
          if (assignableCachedRoles[0]?.id) {
            setForm((p) => ({
              ...p,
              roleId: p.roleId || assignableCachedRoles[0].id,
            }));
          }
        }
        setLoading(false);
      });
    }

    const fetchUsersAndRoles = async () => {
      try {
        const [usersRes, rolesRes, leadsRes] = await Promise.all([
          axiosGet("/users", { limit: 100 }).catch((err) => {
            showSnackbar(
              err.response?.data?.message || "Unable to load employees.",
              "error"
            );
            return null;
          }),
          axiosGet("/roles", { limit: 50 }).catch(() => null),
          axiosGet("/leads", { limit: 100, page: 1 }).catch(() => null),
        ]);
        if (!mounted) return;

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

        const assignedCounts = new Map();
        leadRows.forEach((l) => {
          const uid = l.assignedToId || l.assignedTo?.id;
          if (uid) {
            assignedCounts.set(uid, (assignedCounts.get(uid) || 0) + 1);
          }
        });
        const rows = usersRes?.data?.users || usersRes?.data?.rows || usersRes?.data;
        if (Array.isArray(rows)) {
          const mappedMembers = rows.map((u) => {
            const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
            const initials = `${u.firstName?.[0] || "U"}${u.lastName?.[0] || ""}`.toUpperCase();
            return {
              id: u.id,
              name,
              initials,
              email: u.email,
              phone: u.mobile || "",
              designation: u.designation || "Sales Executive",
              department: u.department?.name || "Sales",
              team: u.team?.name || "",
              reportsTo: u.reportingManager
                ? `${u.reportingManager.firstName || ""} ${u.reportingManager.lastName || ""}`.trim()
                : "—",
              role: u.role?.name || "Sales Executive",
              isSuperAdmin: Boolean(
                u.role?.isSystemRole || u.role?.name === "Super Admin"
              ),
              openLeads: assignedCounts.get(u.id) || 0,
              active: u.status === "active",
              canReceiveLeads: u.status === "active",
            };
          });
          setMembers(mappedMembers);
          writePageCache("team_members", mappedMembers);
        }
        const roleList = rolesRes?.data?.roles || rolesRes?.data || [];
        if (Array.isArray(roleList)) {
          const assignableRoles = roleList.filter(
            (r) =>
              !r.isSystemRole &&
              r.name?.trim().toLowerCase() !== "super admin"
          );
          setRoles(assignableRoles);
          writePageCache("team_roles", assignableRoles);
          if (assignableRoles[0]?.id) {
            setForm((p) => ({
              ...p,
              roleId: p.roleId || assignableRoles[0].id,
            }));
          }
        }
      } catch {
        // Keep empty state when unauthenticated or offline
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchUsersAndRoles();
    return () => {
      mounted = false;
    };
  }, []);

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

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password || !form.roleId) {
      showSnackbar("Role, email, and password are required.", "error");
      return;
    }
    const nameParts = form.name.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || form.email.split("@")[0];
    const lastName = nameParts.slice(1).join(" ") || undefined;

    setSaving(true);
    try {
      const res = await axiosPost("/users", {
        firstName,
        lastName,
        email: form.email.trim(),
        password: form.password,
        mobile: form.phone.trim() || undefined,
        designation: form.designation.trim() || undefined,
        roleId: form.roleId,
      });
      const created = res?.data;
      const roleObj = roles.find((r) => r.id === form.roleId);
      const displayName =
        `${created?.firstName || firstName} ${created?.lastName || lastName || ""}`.trim();
      const initials = displayName
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      setMembers((prev) => [
        ...prev,
        {
          id: created?.id || `e-${Date.now()}`,
          name: displayName,
          initials,
          email: created?.email || form.email.trim(),
          phone: created?.mobile || form.phone || "",
          designation: created?.designation || form.designation,
          department: form.department,
          team: form.team,
          reportsTo: form.reportsTo || "—",
          role: roleObj?.name || "User",
          openLeads: 0,
          active: true,
          canReceiveLeads: true,
        },
      ]);
      setOpenAdd(false);
      setForm((p) => ({ ...p, name: "", email: "", password: "", phone: "" }));
      showSnackbar("Employee created and credentials sent to email.", "success");
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showSnackbar(
        (Array.isArray(apiErrors) && apiErrors[0]?.message) ||
          err.response?.data?.message ||
          "Failed to create employee.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id) => {
    const target = members.find((m) => m.id === id);
    if (!target || target.isSuperAdmin) return;
    const nextActive = !target.active;
    try {
      await axiosPatch(`/users/${id}/status`, {
        status: nextActive ? "active" : "inactive",
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, active: nextActive, canReceiveLeads: nextActive }
            : m
        )
      );
      showSnackbar(
        `User marked ${nextActive ? "active" : "inactive"}.`,
        "success"
      );
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to update user status.",
        "error"
      );
    }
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
              {row.name || "Employee"}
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
          {row.team && (
            <p className="font-delight text-[11.5px] font-normal leading-snug text-[#B8C0CC]">
              {row.team}
            </p>
          )}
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
          disabled={row.isSuperAdmin}
          onClick={() => toggleActive(row.id)}
          title={
            row.isSuperAdmin
              ? "Super Admin is always active"
              : row.active
                ? "Click to mark inactive"
                : "Click to mark active"
          }
          className={`inline-flex items-center justify-center rounded-md border px-3 py-1 text-[12px] font-normal transition-colors ${
            row.isSuperAdmin ? "cursor-not-allowed opacity-80" : "cursor-pointer"
          } ${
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
          {loading && members.length === 0 ? (
            <Loader label="Loading employees..." />
          ) : (
            <DataTable
              columns={columns}
              data={visibleMembers}
              rowKey="id"
              minWidthClass="min-w-[860px]"
              showToolbar={false}
              showPagination={visibleMembers.length > 10}
            />
          )}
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
            <Button type="submit" form="add-employee-form" variant="primary" disabled={saving}>
              {saving ? "Saving..." : "Save Employee"}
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
            <label className="mb-1.5 block text-[12.5px] text-[#475569]">Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="Minimum 8 characters"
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
            label="Role *"
            value={form.roleId}
            onChange={(val) => setForm((p) => ({ ...p, roleId: val }))}
            options={roles.map((r) => ({ label: r.name, value: r.id }))}
          />
        </form>
      </Modal>
    </DashboardShell>
  );
}
