"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Common reusable DataTable component with optional toolbar, row selection, and pagination.
 */
export default function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  minWidthClass = "min-w-[720px]",
  headerRowClassName = "bg-[#EEF6FF] border-y border-[#E2EEFC] font-delight text-[14px] font-normal text-[#0F172A]",
  rowClassName = "hover:bg-[#F8FAFC]/80 transition-colors",
  selectable = false,
  selectedIds = [],
  onToggleAll,
  onToggleRow,
  showToolbar = false,
  resultsPerPage = "10",
  onResultsPerPageChange,
  resultsOptions = ["10", "25", "50"],
  filterOptions = [],
  selectedFilter = "All",
  onFilterSelect,
  onFilterClick,
  showPagination = false,
  paginationLabel,
  currentPage = 1,
  onPageChange,
  totalPages,
  className = "",
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allSelected =
    selectable &&
    data.length > 0 &&
    data.every((row) => selectedIds.includes(row[rowKey]));

  return (
    <div className={`w-full ${className}`}>
      {/* Optional Top Controls */}
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-delight text-[12.5px] font-normal text-[#0F172A]">
              Show Results
            </span>
            <select
              value={resultsPerPage}
              onChange={(e) => onResultsPerPageChange?.(e.target.value)}
              aria-label="Show results per page"
              className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2.5 font-delight text-[12px] text-[#0F172A] focus:outline-none cursor-pointer"
            >
              {resultsOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div ref={filterRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setFilterOpen((prev) => !prev);
                onFilterClick?.();
              }}
              aria-expanded={filterOpen}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 font-delight text-[12.5px] font-normal text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              <span>{selectedFilter && selectedFilter !== "All" ? `Filter: ${selectedFilter}` : "Filter"}</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-150 ${filterOpen ? "rotate-180" : ""}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {filterOpen && filterOptions.length > 0 && (
              <div className="absolute right-0 z-30 mt-1.5 w-44 border border-[#EEF2F6] bg-white p-1.5 shadow-lg">
                {filterOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onFilterSelect?.(option.value);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left font-delight text-[12.5px] transition-colors cursor-pointer ${
                      selectedFilter === option.value
                        ? "bg-[#00213E] text-white"
                        : "text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className={`w-full ${minWidthClass} border-collapse text-left`}>
          <thead>
            <tr className={headerRowClassName}>
              {selectable && (
                <th className="w-12 py-3.5 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => onToggleAll?.()}
                    aria-label="Select all rows"
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#00213E] cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.headerClassName || "py-3.5 px-3 font-normal"}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="bg-white">
            {data.map((row) => {
              const id = row[rowKey];
              const isChecked = selectable && selectedIds.includes(id);

              return (
                <tr
                  key={id}
                  className={rowClassName}
                >
                  {selectable && (
                    <td
                      className="py-4 pl-5 pr-2 align-middle"
                      style={{ borderBottom: "0.5px solid #D1D1D1" }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleRow?.(id)}
                        aria-label={`Select row ${id}`}
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#00213E] cursor-pointer"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{ borderBottom: "0.5px solid #D1D1D1" }}
                      className={col.cellClassName || "py-4 px-3 align-middle font-delight text-[14px] font-normal text-[#0F172A]"}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Optional Pagination Footer */}
      {showPagination && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] px-5 py-3.5">
          <span className="font-delight text-[12.5px] font-normal text-[#0F172A]">
            {paginationLabel ?? `Showing 1-${resultsPerPage}`}
          </span>

          <div className="inline-flex h-8 items-center rounded-lg border border-[#E2E8F0] bg-white px-2 gap-2">
            <button
              type="button"
              onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="flex h-6 w-6 items-center justify-center rounded text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <span className="min-w-[20px] text-center font-delight text-[12.5px] font-normal text-[#0F172A]">
              {String(currentPage).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() =>
                onPageChange?.(
                  totalPages ? Math.min(totalPages, currentPage + 1) : currentPage + 1
                )
              }
              disabled={Boolean(totalPages && currentPage >= totalPages)}
              aria-label="Next page"
              className="flex h-6 w-6 items-center justify-center rounded text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
