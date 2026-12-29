import { axiosGet } from "@/Axios";

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("crm_user") || "null");
  } catch {
    return null;
  }
}

export function isSuperAdminUser(user) {
  const roleName = (user?.role?.name || user?.roleName || "").toLowerCase();
  return Boolean(user?.role?.isSystemRole || roleName === "super admin");
}

export function isAdminUser(user) {
  const roleName = (user?.role?.name || user?.roleName || "").toLowerCase();
  return Boolean(
    user?.role?.isSystemRole ||
      roleName === "super admin" ||
      roleName === "admin"
  );
}

export function getUserPermissions(user) {
  if (!user) return [];
  if (Array.isArray(user.permissions)) {
    return user.permissions;
  }
  if (Array.isArray(user.role?.permissions)) {
    return user.role.permissions
      .map((p) => (typeof p === "string" ? p : p?.permissionKey))
      .filter(Boolean);
  }
  return [];
}

export function hasUserPermissionsLoaded(user) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  return Array.isArray(user.permissions) || Array.isArray(user.role?.permissions);
}

export function hasAnyPermission(user, requiredKeys) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  if (!requiredKeys || requiredKeys.length === 0) return true;
  const perms = getUserPermissions(user);
  return requiredKeys.some((k) => perms.includes(k));
}

export function hasPermission(user, permissionKey) {
  return hasAnyPermission(user, permissionKey ? [permissionKey] : []);
}

export const ROUTE_PERMISSIONS = [
  { prefix: "/all-leads", permissions: ["leads.view"] },
  { prefix: "/pipeline", permissions: ["pipelines.view", "leads.view"] },
  { prefix: "/follow-ups", permissions: ["follow_ups.view"] },
  { prefix: "/tasks", permissions: ["tasks.view"] },
  { prefix: "/calendar", permissions: ["follow_ups.view", "tasks.view"] },
  { prefix: "/contacts", permissions: ["contacts.view", "organizations.view", "customers.view"] },
  { prefix: "/deals", permissions: ["deals.view"] },
  { prefix: "/quotations", permissions: ["quotations.view"] },
  { prefix: "/customers", permissions: ["customers.view"] },
  { prefix: "/reports", permissions: ["reports.view"] },
  { prefix: "/team", permissions: ["teams.view", "users.view"] },
  { prefix: "/roles", permissions: ["roles.view"] },
  { prefix: "/settings", permissions: ["settings.view"] },
  { prefix: "/notifications", permissions: ["notifications.view"] },
];

export function getRequiredPermissionsForPath(pathname) {
  if (!pathname || pathname === "/") return ["dashboard.view"];
  const match = ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.prefix));
  return match ? match.permissions : [];
}

export function canAccessPath(user, pathname) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  const required = getRequiredPermissionsForPath(pathname);
  if (required.length === 0) return true;
  return hasAnyPermission(user, required);
}

export function getFirstAccessiblePath(user) {
  if (!user) return "/login";
  if (canAccessPath(user, "/")) return "/";
  const found = ROUTE_PERMISSIONS.find((r) => canAccessPath(user, r.prefix));
  return found ? found.prefix : null;
}

function decodeTokenUserId() {
  if (typeof window === "undefined") return null;
  try {
    const token = localStorage.getItem("crm_token");
    if (!token) return null;
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload?.id || payload?.userId || payload?.sub || null;
  } catch {
    return null;
  }
}

/**
 * Resolves the logged-in user with role & permission details, refreshing from /auth/me.
 */
export async function resolveCurrentUser(forceRefresh = false) {
  const stored = getStoredUser();
  if (!forceRefresh && stored?.id && stored?.role?.name && hasUserPermissionsLoaded(stored)) {
    return stored;
  }

  try {
    const res = await axiosGet("/auth/me");
    if (res?.data) {
      const merged = { ...(stored || {}), ...res.data };
      if (typeof window !== "undefined") {
        localStorage.setItem("crm_user", JSON.stringify(merged));
        window.dispatchEvent(new Event("storage"));
      }
      return merged;
    }
  } catch {
    // Fall back to /users/:id if /auth/me is unavailable on an older backend instance
  }

  const userId = stored?.id || decodeTokenUserId();
  if (!userId) return stored;

  try {
    const res = await axiosGet(`/users/${userId}`);
    if (res?.data) {
      const merged = { ...(stored || {}), ...res.data };
      if (typeof window !== "undefined") {
        localStorage.setItem("crm_user", JSON.stringify(merged));
        window.dispatchEvent(new Event("storage"));
      }
      return merged;
    }
  } catch {
    // Ignore if restricted
  }

  return stored || (userId ? { id: userId } : null);
}
