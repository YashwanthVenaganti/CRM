
"use client";

import React from "react";
import Button from "@/Components/common/Button";

export default function QuickActionsCard({ onAction }) {
  const outlineButtonClass = "justify-start";

  return (
    <div className="crm-card p-4 sm:p-5">
      <p className="mb-3 font-delight text-[16px] font-normal leading-none tracking-normal text-[#CECECE]">
        Quick Actions
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

        {/* Add Lead */}
        <Button
          variant="outline"
          size="lg"
          className={outlineButtonClass}
          onClick={() => onAction?.("add-lead")}
          icon={
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981] text-white">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          }
        >
          Add Lead
        </Button>

        {/* Pipeline */}
        <Button
          variant="outline"
          size="lg"
          className={outlineButtonClass}
          onClick={() => onAction?.("pipeline")}
          icon={
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F7EE] text-[#10B981]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h6v6H3zM15 6h6v6h-6zM9 9h6M12 9v9h3" />
              </svg>
            </span>
          }
        >
          Pipeline
        </Button>

        {/* Follow-ups */}
        <Button
          variant="outline"
          size="lg"
          className={outlineButtonClass}
          onClick={() => onAction?.("follow-ups")}
          icon={
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F7EE] text-[#10B981]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
            </span>
          }
        >
          Follow-ups
        </Button>

        {/* Reports */}
        <Button
          variant="outline"
          size="lg"
          className={outlineButtonClass}
          onClick={() => onAction?.("reports")}
          icon={
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F7EE] text-[#10B981]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
              </svg>
            </span>
          }
        >
          Reports
        </Button>

      </div>
    </div>
  );
}
