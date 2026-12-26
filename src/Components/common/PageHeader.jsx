"use client";

import React from "react";

/**
 * Common PageHeader card matching the All Leads developed UI.
 */
export default function PageHeader({ title, subtitle, actions, className = "" }) {
  return (
    <section
      className={`crm-card p-5 sm:px-6 sm:py-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] items-center gap-4 ${className}`}
    >
      <div>
        <h1 className="font-delight text-[32px] sm:text-[36px] font-normal leading-none tracking-normal text-[#0F172A]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 font-delight text-[13px] font-normal leading-none tracking-normal text-[#A3A3A3]">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </section>
  );
}
