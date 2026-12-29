import { getStoredUser } from "@/utils/authUser";

const CACHE_PREFIX = "wtw_cache_v1_";

function getCacheScope() {
  if (typeof window === "undefined") return "ssr";
  const user = getStoredUser();
  return user?.id || "anon";
}

export function readPageCache(key, fallback = null) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${getCacheScope()}_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writePageCache(key, value) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      `${CACHE_PREFIX}${getCacheScope()}_${key}`,
      JSON.stringify(value)
    );
  } catch {
    // Ignore quota errors
  }
}
