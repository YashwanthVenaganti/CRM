"use client";

import React, { useEffect, useState } from "react";
import { axiosDelete, axiosGet, axiosPost, axiosPut } from "@/Axios";
import { readPageCache, writePageCache } from "@/utils/pageCache";
import { showSnackbar } from "@/Components/common/Snackbar";
import DashboardShell from "@/Components/common/DashboardShell";
import PageHeader from "@/Components/common/PageHeader";
import Button from "@/Components/common/Button";
import Dropdown from "@/Components/common/Dropdown";
import Modal from "@/Components/common/Modal";
import Loader from "@/Components/common/Loader";

const MODULES = [
  "Dashboard",
  "Leads",
  "Pipeline",
  "Follow-ups",
  "Tasks",
  "Contacts & Companies",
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

const buildFullPermissions = () =>
  MODULES.reduce((acc, mod) => {
    acc[mod] = [...ACTIONS];
    return acc;
  }, {});

const BACKEND_MODULE_MAP = {
  dashboard: "Dashboard",
  leads: "Leads",
  pipelines: "Pipeline",
  follow_ups: "Follow-ups",
  tasks: "Tasks",
  contacts: "Contacts & Companies",
  organizations: "Contacts & Companies",
  deals: "Deals",
  quotations: "Quotations",
  teams: "Team",
  users: "Team",
  roles: "Roles",
  settings: "Settings",
};

const BACKEND_ACTION_MAP = {
  view: "View",
  create: "Add",
  update: "Edit",
  delete: "Delete",
  assign: "Assign",
  reassign: "Reassign",
  import: "Import",
  export: "Export",
  approve: "Approve",
  download: "Download",
};

const mapBackendPermissions = (role) => {
  if (role?.isSystemRole || role?.name === "Super Admin") {
    return buildFullPermissions();
  }
  if (!Array.isArray(role?.permissions)) {
    return role?.permissions && typeof role.permissions === "object"
      ? role.permissions
      : {};
  }
  const matrix = {};
  role.permissions.forEach((p) => {
    const key = p.permissionKey || "";
    const [rawMod, rawAct] = key.split(".");
    const uiMod = BACKEND_MODULE_MAP[rawMod];
    const uiAct = BACKEND_ACTION_MAP[rawAct];
    if (uiMod && uiAct) {
      matrix[uiMod] = matrix[uiMod] || [];
      if (!matrix[uiMod].includes(uiAct)) {
        matrix[uiMod].push(uiAct);
      }
    }
  });
  return matrix;
};

const UI_TO_BACKEND_MODULES = {
  Dashboard: ["dashboard"],
  Leads: ["leads"],
  Pipeline: ["pipelines"],
  "Follow-ups": ["follow_ups"],
  Tasks: ["tasks"],
  "Contacts & Companies": ["contacts", "organizations"],
  Deals: ["deals"],
  Quotations: ["quotations"],
  Team: ["teams", "users"],
  Roles: ["roles"],
  Settings: ["settings", "companies", "lead_sources", "custom_fields"],
};

const UI_TO_BACKEND_ACTION = {
  View: "view",
  Add: "create",
  Edit: "update",
  Delete: "delete",
  Assign: "assign",
  Reassign: "reassign",
  Import: "import",
  Export: "export",
  Approve: "approve",
  Download: "download",
};

const matrixToPermissionIds = (matrix, allPermissions) => {
  const keyToId = new Map(
    allPermissions.map((p) => [p.permissionKey, p.id])
  );
  const ids = new Set();
  Object.entries(matrix || {}).forEach(([uiMod, actions]) => {
    const backendMods = UI_TO_BACKEND_MODULES[uiMod] || [];
    (actions || []).forEach((uiAct) => {
      const backendAct = UI_TO_BACKEND_ACTION[uiAct];
      if (!backendAct) return;
      backendMods.forEach((bm) => {
        const id = keyToId.get(`${bm}.${backendAct}`);
        if (id) ids.add(id);
      });
    });
  });
  return Array.from(ids);
};

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [copyFrom, setCopyFrom] = useState("");

  useEffect(() => {
    let mounted = true;
    const cachedRoles = readPageCache("roles_list");
    const cachedPerms = readPageCache("roles_permissions");
    if (Array.isArray(cachedRoles) && cachedRoles.length > 0) {
      Promise.resolve().then(() => {
        if (!mounted) return;
        setRoles(cachedRoles);
        setSelectedRoleId((prev) => prev || cachedRoles[0].id);
        setCopyFrom((prev) => prev || cachedRoles[0].id);
        if (Array.isArray(cachedPerms)) setAllPermissions(cachedPerms);
        setLoading(false);
      });
    }

    const fetchRoles = async () => {
      try {
        const [rolesRes, permsRes] = await Promise.all([
          axiosGet("/roles", { limit: 50 }),
          axiosGet("/permissions", { limit: 100 }).catch(() => null),
        ]);
        if (!mounted) return;
        const permList = permsRes?.data?.permissions || permsRes?.data || [];
        if (Array.isArray(permList)) {
          setAllPermissions(permList);
          writePageCache("roles_permissions", permList);
        }
        const rows = rolesRes?.data?.roles || rolesRes?.data?.rows || rolesRes?.data;
        if (mounted && Array.isArray(rows) && rows.length > 0) {
          const mappedRoles = rows.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description || "",
            isSystemRole: Boolean(r.isSystemRole),
            membersCount: r.membersCount ?? 0,
            visibility: r.visibility || "All company records",
            permissions: mapBackendPermissions(r),
          }));
          setRoles(mappedRoles);
          writePageCache("roles_list", mappedRoles);
          setSelectedRoleId((prev) => prev || rows[0].id);
          setCopyFrom((prev) => prev || rows[0].id);
        }
      } catch {
        // Fallback to initial roles
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchRoles();
    return () => {
      mounted = false;
    };
  }, []);

  const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0] || {
    id: "",
    name: "No Role Selected",
    description: "",
    membersCount: 0,
    visibility: "All company records",
    permissions: {},
  };
  const activeMeta = ROLE_META[activeRole?.id] || {
    leadMember: `${activeRole?.membersCount ?? 0} Members`,
    description:
      activeRole?.description ||
      "Configure record visibility and module actions for this role.",
  };

  const isSuperAdmin = Boolean(
    activeRole?.isSystemRole || activeRole?.name === "Super Admin"
  );

  const availablePermissionKeys = new Set(
    allPermissions.map((p) => p.permissionKey)
  );

  const hasBackendPermission = (mod, act) => {
    if (allPermissions.length === 0) return true;
    const backendMods = UI_TO_BACKEND_MODULES[mod] || [];
    const backendAct = UI_TO_BACKEND_ACTION[act];
    if (!backendAct) return false;
    return backendMods.some((bm) =>
      availablePermissionKeys.has(`${bm}.${backendAct}`)
    );
  };

  const togglePerm = async (mod, act) => {
    if (isSuperAdmin || !activeRole?.id) return;
    if (allPermissions.length === 0) {
      showSnackbar("Permissions list not loaded yet. Please refresh.", "error");
      return;
    }
    if (!hasBackendPermission(mod, act)) return;
    const prevPermissions = activeRole.permissions || {};
    const current = prevPermissions[mod] || [];
    const nextActions = current.includes(act)
      ? current.filter((a) => a !== act)
      : [...current, act];
    const nextMatrix = { ...prevPermissions, [mod]: nextActions };

    setRoles((prev) =>
      prev.map((r) =>
        r.id === activeRole.id ? { ...r, permissions: nextMatrix } : r
      )
    );

    const permissionIds = matrixToPermissionIds(nextMatrix, allPermissions);
    try {
      await axiosPut(`/roles/${activeRole.id}/permissions`, { permissionIds });
      showSnackbar("Permissions updated successfully.", "success");
    } catch (err) {
      setRoles((prev) =>
        prev.map((r) =>
          r.id === activeRole.id ? { ...r, permissions: prevPermissions } : r
        )
      );
      showSnackbar(
        err.response?.data?.message || "Failed to update permissions.",
        "error"
      );
    }
  };

  const handleVisibilityChange = (val) => {
    if (isSuperAdmin) return;
    setRoles((prev) =>
      prev.map((r) => (r.id === activeRole.id ? { ...r, visibility: val } : r))
    );
  };

  const handleDeleteRole = async () => {
    if (isSuperAdmin || roles.length <= 1 || !activeRole?.id) return;
    try {
      await axiosDelete(`/roles/${activeRole.id}`);
      const remaining = roles.filter((r) => r.id !== activeRole.id);
      setRoles(remaining);
      setSelectedRoleId(remaining[0]?.id || "");
      showSnackbar("Role deleted successfully.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to delete role.",
        "error"
      );
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    const trimmedName = newRoleName.trim();
    if (!trimmedName) return;
    const template = roles.find((r) => r.id === copyFrom) || roles[0];
    const visibility = template?.visibility || "All company records";
    const permissions = template?.permissions
      ? JSON.parse(JSON.stringify(template.permissions))
      : {};

    try {
      const res = await axiosPost("/roles", {
        name: trimmedName,
        description: `Custom role (${visibility})`,
      });
      const created = res?.data;
      const id = created?.id || `role-${Date.now()}`;
      if (created?.id && allPermissions.length > 0) {
        const permissionIds = matrixToPermissionIds(permissions, allPermissions);
        if (permissionIds.length > 0) {
          await axiosPut(`/roles/${created.id}/permissions`, { permissionIds });
        }
      }
      setRoles((prev) => [
        ...prev,
        {
          id,
          name: created?.name || trimmedName,
          description: created?.description || "",
          visibility,
          membersCount: 0,
          permissions,
        },
      ]);
      setSelectedRoleId(id);
      setNewRoleName("");
      setOpenCreate(false);
      showSnackbar("Role created successfully.", "success");
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to create role.",
        "error"
      );
    }
  };

  const handleSelectRole = async (roleId) => {
    setSelectedRoleId(roleId);
    try {
      const res = await axiosGet(`/roles/${roleId}`);
      if (res?.data) {
        const fresh = res.data;
        setRoles((prev) =>
          prev.map((r) =>
            r.id === roleId
              ? {
                  ...r,
                  name: fresh.name || r.name,
                  description: fresh.description || r.description,
                  isSystemRole: Boolean(fresh.isSystemRole),
                  membersCount: fresh.membersCount ?? r.membersCount ?? 0,
                  permissions: mapBackendPermissions(fresh),
                }
              : r
          )
        );
      }
    } catch {
      // Keep existing role permissions if offline
    }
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
        {loading && roles.length === 0 ? (
          <div className="crm-card">
            <Loader label="Loading roles & permissions..." />
          </div>
        ) : (
        <>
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
                    handleSelectRole(r.id);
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
            disabled={isSuperAdmin || roles.length <= 1}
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
                  disabled={isSuperAdmin}
                  onClick={() => handleVisibilityChange(opt.value)}
                  className={`rounded-lg px-4 py-2 text-[12.5px] font-normal transition-all ${
                    isSuperAdmin ? "cursor-not-allowed opacity-75" : "cursor-pointer"
                  } ${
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
                        const supported = isSuperAdmin || hasBackendPermission(mod, act);
                        const checked = supported && granted.includes(act);
                        const cellDisabled = isSuperAdmin || !supported;
                        return (
                          <td key={act} className="py-4 px-3 text-center">
                            {!supported ? (
                              <span className="text-[12px] text-[#CBD5E1]">—</span>
                            ) : (
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${mod} ${act}`}
                                disabled={cellDisabled}
                                onClick={() => togglePerm(mod, act)}
                                className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                                  cellDisabled
                                    ? "cursor-not-allowed opacity-70"
                                    : "cursor-pointer"
                                } ${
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
                            )}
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
        </>
        )}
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
