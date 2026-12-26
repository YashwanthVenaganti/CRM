
"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardShell({
  activeNav = "admin",
  onNavChange,
  searchValue = "",
  onSearchChange,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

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
          {children}
        </main>
      </div>
    </div>
  );
}
