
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

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#F6F8FB] bg-[url('/background.png')] bg-cover bg-center bg-no-repeat lg:grid-cols-[248px_1fr]">

      <Sidebar
        activeItem={activeNav}
        onSelectItem={onNavChange}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="grid min-w-0 grid-rows-[auto_1fr]">
        <Header
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="min-w-0 bg-transparent px-4 pb-8 pt-2 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
