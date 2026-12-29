"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Loader from "./Loader";
import {
  canAccessPath,
  getFirstAccessiblePath,
  getStoredUser,
  hasUserPermissionsLoaded,
  resolveCurrentUser,
} from "@/utils/authUser";

const subscribeAuth = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

export default function DashboardShell({
  activeNav = "admin",
  onNavChange,
  searchValue = "",
  onSearchChange,
  children,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [checkingPerms, setCheckingPerms] = useState(() => {
    const stored = getStoredUser();
    return !hasUserPermissionsLoaded(stored);
  });

  const hasToken = useSyncExternalStore(
    subscribeAuth,
    () => Boolean(localStorage.getItem("crm_token")),
    () => false
  );

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("crm_token") : null;
    if (!token) {
      router.replace("/login");
      return;
    }

    let mounted = true;
    resolveCurrentUser(true).then((resolved) => {
      if (!mounted) return;
      if (resolved) setCurrentUser(resolved);
      setCheckingPerms(false);
    });

    return () => {
      mounted = false;
    };
  }, [router, pathname]);

  const permissionsLoaded = hasUserPermissionsLoaded(currentUser);
  const isAllowed = !permissionsLoaded || canAccessPath(currentUser, pathname);
  const firstAllowed = permissionsLoaded ? getFirstAccessiblePath(currentUser) : null;

  useEffect(() => {
    if (!checkingPerms && permissionsLoaded && !isAllowed && pathname === "/" && firstAllowed) {
      router.replace(firstAllowed);
    }
  }, [checkingPerms, permissionsLoaded, isAllowed, pathname, firstAllowed, router]);

  if (!hasToken) {
    return null;
  }

  return (
    <div
      className={`grid min-h-screen w-full grid-cols-1 bg-[url('/background.png')] bg-cover bg-center bg-no-repeat bg-fixed ${
        desktopSidebarOpen ? "lg:grid-cols-[276px_1fr]" : "lg:grid-cols-1"
      }`}
    >
      <Sidebar
        activeItem={activeNav}
        onSelectItem={onNavChange}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopOpen={desktopSidebarOpen}
        onCloseDesktop={() => setDesktopSidebarOpen(false)}
      />

      <div className="grid min-w-0 grid-rows-[auto_1fr]">
        <Header
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          desktopSidebarOpen={desktopSidebarOpen}
          onOpenMobileMenu={() => {
            setMobileMenuOpen(true);
            setDesktopSidebarOpen(true);
          }}
        />

        <main className="min-w-0 bg-transparent px-4 pb-8 pt-2 sm:px-6">
          {checkingPerms && !permissionsLoaded ? (
            <Loader label="Checking permissions..." />
          ) : !isAllowed ? (
            <div className="crm-card mx-auto mt-10 max-w-md p-8 text-center">
              <h2 className="text-[20px] font-semibold text-[#0F172A]">
                Access Denied
              </h2>
              <p className="mt-2 text-[13.5px] text-[#64748B]">
                You do not have permission to access this module. Contact your administrator if you need access.
              </p>
              {firstAllowed && (
                <button
                  type="button"
                  onClick={() => router.replace(firstAllowed)}
                  className="mt-5 rounded-lg bg-[#00213E] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#043D7E] cursor-pointer"
                >
                  Go to Permitted Page
                </button>
              )}
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
