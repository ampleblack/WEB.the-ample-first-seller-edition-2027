"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "./Icons";

export interface DropdownOption {
  value: string;
  label: string;
  meta?: string;
}

interface CustomDropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function CustomDropdown({
  value,
  options,
  onChange,
  placeholder = "Select an option",
  ariaLabel,
  className = "",
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-none border bg-white px-3.5 text-left text-[14.5px] transition-colors focus:outline-none ${
          open ? "border-black" : "border-black/25 hover:border-black"
        }`}
      >
        <span
          className={`truncate ${
            selected ? "font-medium text-black" : "text-black/40"
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-black/60 transition-transform duration-200 ${
            open ? "rotate-180 text-black" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 left-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-none border border-black/20 bg-white py-1 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.22)]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-left text-[14px] transition-colors ${
                    isSelected
                      ? "bg-[#2C3E35] font-semibold text-white"
                      : "text-[#111315] hover:bg-[#ECEFEA] hover:text-[#2C3E35]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {opt.meta && (
                      <span
                        className={`text-[12px] ${
                          isSelected ? "text-white/75" : "text-black/45"
                        }`}
                      >
                        {opt.meta}
                      </span>
                    )}
                    {isSelected && <CheckIcon className="h-3.5 w-3.5" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
