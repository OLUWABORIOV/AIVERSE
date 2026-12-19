"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  ALL_NIGERIAN_BANKS,
  NIGERIAN_BANK_GROUPS,
  OTHER_BANK_OPTION,
} from "@/lib/nigerian-banks";

interface NigerianBankSelectProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

export function NigerianBankSelect({ value, onChange, id = "bank-name" }: NigerianBankSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [customMode, setCustomMode] = useState(
    Boolean(value) && !ALL_NIGERIAN_BANKS.includes(value)
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 10);
      return () => window.clearTimeout(timer);
    }
    setQuery("");
  }, [open]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NIGERIAN_BANK_GROUPS;
    return NIGERIAN_BANK_GROUPS.map((group) => ({
      label: group.label,
      banks: group.banks.filter((bank) => bank.toLowerCase().includes(q)),
    })).filter((group) => group.banks.length > 0);
  }, [query]);

  function handleSelect(bank: string) {
    setCustomMode(false);
    onChange(bank);
    setOpen(false);
  }

  function handleSelectOther() {
    setCustomMode(true);
    if (ALL_NIGERIAN_BANKS.includes(value)) {
      onChange("");
    }
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`mt-input flex items-center justify-between gap-2 text-left transition ${
          open ? "border-ink" : ""
        }`}
      >
        <span className={`truncate ${value || customMode ? "text-ink" : "text-muted/70"}`}>
          {customMode ? OTHER_BANK_OPTION : value || "Select your Nigerian bank"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Nigerian Banks"
          className="absolute left-0 right-0 z-40 mt-1 rounded-md border border-cobalt bg-white shadow-[0_12px_28px_rgba(10,29,92,0.14)]"
        >
          <div className="sticky top-0 border-b border-stone bg-canvas p-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bank... e.g. GTBank, OPay, Zenith"
                className="w-full rounded border border-stone bg-white py-2 pl-8 pr-2.5 text-[13px] text-ink outline-none placeholder:text-muted/70 focus:border-cobalt"
              />
            </div>
          </div>

          <div className="max-h-[260px] overflow-y-auto overscroll-contain">
            {filteredGroups.length === 0 ? (
              <div className="px-3.5 py-4 text-[13px] text-muted">
                No bank matched &ldquo;{query}&rdquo;.
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.label}>
                  <div className="sticky top-0 border-b border-line bg-canvas px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-mutedAlt">
                    {group.label}
                  </div>
                  <ul>
                    {group.banks.map((bank) => {
                      const isSelected = !customMode && value === bank;
                      return (
                        <li key={bank}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(bank)}
                            className={`flex w-full items-center justify-between gap-2 border-b border-line/70 px-3.5 py-2.5 text-left text-[13px] transition ${
                              isSelected
                                ? "bg-accent/35 font-semibold text-ink"
                                : "bg-white text-ink hover:bg-canvas"
                            }`}
                          >
                            <span className="truncate">{bank}</span>
                            {isSelected && <Check className="h-4 w-4 shrink-0 text-ink" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}

            <button
              type="button"
              role="option"
              aria-selected={customMode}
              onClick={handleSelectOther}
              className={`flex w-full items-center justify-between gap-2 border-t border-stone px-3.5 py-2.5 text-left text-[13px] font-medium transition ${
                customMode
                  ? "bg-accent/35 font-semibold text-ink"
                  : "bg-canvas text-ink hover:bg-accent/20"
              }`}
            >
              <span>{OTHER_BANK_OPTION}</span>
              {customMode && <Check className="h-4 w-4 shrink-0 text-ink" />}
            </button>
          </div>
        </div>
      )}

      {customMode && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your bank name"
          className="mt-input mt-2"
        />
      )}
    </div>
  );
}
