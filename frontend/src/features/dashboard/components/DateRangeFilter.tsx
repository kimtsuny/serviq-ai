"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Check, ChevronDown } from "lucide-react";
import type { DateRangeOption, DateRangeValue } from "../types/dashboard";

interface DateRangeFilterProps {
  options: readonly DateRangeOption[];
  defaultValue?: DateRangeValue;
}

export function DateRangeFilter({
  options,
  defaultValue = "7d",
}: DateRangeFilterProps) {
  const [selectedValue, setSelectedValue] = useState<DateRangeValue>(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedOption =
    options.find((option) => option.value === selectedValue) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative w-fit shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="date-range-listbox"
        aria-label={`نطاق التاريخ: ${selectedOption?.label ?? ""}`}
        className="inline-flex h-10 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-xs transition-colors hover:border-slate-300 hover:bg-dashboard-bg/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Calendar
          className="h-4 w-4 shrink-0 text-muted-foreground"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span>{selectedOption?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id="date-range-listbox"
          role="listbox"
          aria-label="اختيار نطاق التاريخ"
          className="absolute left-0 top-full z-30 mt-2 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
        >
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedValue(option.value);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-right text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-foreground hover:bg-dashboard-bg"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-primary"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
