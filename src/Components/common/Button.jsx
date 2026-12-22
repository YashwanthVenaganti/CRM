
"use client";

import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-[#00213E] text-white border border-transparent shadow-sm",

  outline:
    "bg-white text-black border border-[#7DFFBC] shadow-[0px_4px_35px_0px_#D2D2D240]",

  soft:
    "bg-[#F8FAFC] text-[#1E293B] border border-[#E8EEF5]",

  ghost:
    "bg-transparent text-[#475569] border border-transparent",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-[12px] rounded-lg gap-1.5",
  md: "h-10 px-4 text-[13px] rounded-xl gap-2",
  lg: "h-11 px-5 text-[16px] rounded-xl gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  trailingIcon,
  className = "",
  type = "button",
  ...props
}) {
  const variantClass =
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      className={`
        inline-flex items-center justify-center
        font-delight font-normal leading-none tracking-normal
        transition-all duration-200
        cursor-pointer select-none

        focus:outline-none
        focus-visible:ring-2 focus-visible:ring-[#0B63B8]/40
        disabled:opacity-50 disabled:pointer-events-none

        hover:bg-[#00213E]
        hover:text-white
        hover:shadow-[0px_4px_35px_0px_#D2D2D240]

        active:bg-[#00213E]
        active:text-white
        active:shadow-[0px_4px_35px_0px_#D2D2D240]

        ${variantClass}
        ${sizeClass}
        ${className}
      `}
      {...props}
    >
      {icon && (
        <span className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      )}

      {children && <span>{children}</span>}

      {trailingIcon && (
        <span className="inline-flex shrink-0 items-center">
          {trailingIcon}
        </span>
      )}
    </button>
  );
}
