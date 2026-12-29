"use client";

import React, { useState } from "react";
import Dropdown from "@/Components/common/Dropdown";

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
  currentPage,
  onPageChange,
  totalPages,
  className = "",
  scrollContainerClassName = "",
}) {
  const [internalPage, setInternalPage] = useState(1);
  const [internalPerPage, setInternalPerPage] = useState(resultsPerPage || "10");

  const isControlledPage = typeof onPageChange === "function";
  const isControlledPerPage = typeof onResultsPerPageChange === "function";

  const activePerPage = isControlledPerPage ? resultsPerPage : internalPerPage;
  const pageSize = Number(activePerPage) || 10;
  const computedTotalPages =
    totalPages ?? Math.max(1, Math.ceil(data.length / pageSize));
  const rawPage = isControlledPage ? currentPage ?? 1 : internalPage;
  const activePage = Math.min(Math.max(1, rawPage), computedTotalPages);

  const handlePerPageChange = (val) => {
    if (isControlledPerPage) {
      onResultsPerPageChange(val);
    } else {
      setInternalPerPage(val);
      setInternalPage(1);
    }
  };

  const handlePageChange = (nextPage) => {
    if (isControlledPage) {
      onPageChange(nextPage);
    } else {
      setInternalPage(nextPage);
    }
  };

  const visibleData =
    showPagination && !isControlledPage
      ? data.slice((activePage - 1) * pageSize, activePage * pageSize)
      : data;

  const allSelected =
    selectable &&
    visibleData.length > 0 &&
    visibleData.every((row) => selectedIds.includes(row[rowKey]));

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
              value={activePerPage}
              onChange={(e) => handlePerPageChange(e.target.value)}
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

          {filterOptions.length > 0 && (
            <div className="w-44">
              <Dropdown
                variant="compact"
                align="right"
                options={filterOptions}
                value={selectedFilter}
                onChange={(val) => {
                  onFilterSelect?.(val);
                  onFilterClick?.();
                }}
                placeholder="Filter"
                icon={
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 6h16M7 12h10M10 18h4" />
                  </svg>
                }
              />
            </div>
          )}
        </div>
      )}

      {/* Responsive Table */}
      <div className={`overflow-x-auto ${scrollContainerClassName}`}>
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
            {visibleData.map((row) => {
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
            {paginationLabel ??
              `Showing ${visibleData.length} of ${data.length}`}
          </span>

          <div className="inline-flex h-8 items-center rounded-lg border border-[#E2E8F0] bg-white px-2 gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(Math.max(1, activePage - 1))}
              disabled={activePage <= 1}
              aria-label="Previous page"
              className="flex h-6 w-6 items-center justify-center rounded text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <span className="min-w-[20px] text-center font-delight text-[12.5px] font-normal text-[#0F172A]">
              {String(activePage).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() =>
                handlePageChange(
                  Math.min(computedTotalPages, activePage + 1)
                )
              }
              disabled={activePage >= computedTotalPages}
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
