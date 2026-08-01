"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { addMonths, buildMonthGrid, formatMonthYear, isSameDay, weekdayLabels } from "@/lib/date";

export interface DatePickerProps {
  label?: string;
  value: string; // mesmo formato do <input type="date">: "YYYY-MM-DD"
  onChange: (value: string) => void;
  placeholder?: string;
}

function parseDateValue(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function toDateValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function DatePicker({ label, value, onChange, placeholder = "Selecionar data" }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = parseDateValue(value);
  const [viewMonth, setViewMonth] = useState(() => selected ?? new Date());

  useEffect(() => {
    if (selected) setViewMonth(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const grid = buildMonthGrid(viewMonth);
  const today = new Date();

  function pickDay(day: Date) {
    onChange(toDateValue(day));
    setOpen(false);
  }

  const displayValue = selected
    ? selected.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
    : "";

  return (
    <div className="relative flex flex-col gap-1.5" ref={containerRef}>
      {label && <label className="text-xs font-medium text-muted-foreground">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <CalendarIcon size={16} className="shrink-0 text-muted-foreground" />
        <span className={displayValue ? "text-foreground" : "text-muted-foreground"}>
          {displayValue || placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-20 mt-1 w-64 rounded-card border border-border bg-card p-3 shadow-card">
          <div className="flex items-center justify-between pb-2">
            <button
              type="button"
              onClick={() => setViewMonth((d) => addMonths(d, -1))}
              className="flex h-7 w-7 items-center justify-center rounded-control text-muted-foreground hover:bg-muted"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-foreground">{formatMonthYear(viewMonth)}</span>
            <button
              type="button"
              onClick={() => setViewMonth((d) => addMonths(d, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-control text-muted-foreground hover:bg-muted"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {weekdayLabels().map((w) => (
              <div key={w} className="text-center text-[10px] font-medium text-muted-foreground">
                {w[0]}
              </div>
            ))}
            {grid.map(({ date, isCurrentMonth }) => {
              const isSelected = selected && isSameDay(date, selected);
              const isToday = isSameDay(date, today);
              return (
                <button
                  type="button"
                  key={date.toISOString()}
                  onClick={() => pickDay(date)}
                  className={cn(
                    "mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs",
                    isSelected
                      ? "bg-primary font-semibold text-primary-foreground"
                      : isToday
                        ? "border border-primary text-primary"
                        : isCurrentMonth
                          ? "text-foreground hover:bg-muted"
                          : "text-muted-foreground/40 hover:bg-muted"
                  )}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="mt-2 w-full text-center text-xs font-medium text-primary"
            >
              Limpar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
