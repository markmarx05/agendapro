"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { addMonths, buildMonthGrid, formatMonthYear, isSameDay, weekdayLabels } from "@/lib/date";

export interface DateTimePickerProps {
  label?: string;
  value: string; // mesmo formato do <input type="datetime-local">: "YYYY-MM-DDTHH:mm"
  onChange: (value: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function parseLocalValue(value: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DateTimePicker({ label, value, onChange }: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = parseLocalValue(value);
  const [viewMonth, setViewMonth] = useState(() => selected ?? new Date());

  useEffect(() => {
    if (selected) setViewMonth(selected);
    // Só precisa re-sincronizar quando o valor externo mudar (ex.: ao abrir o modo de edição).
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
    const base = selected ?? new Date();
    const next = new Date(day);
    next.setHours(base.getHours(), base.getMinutes(), 0, 0);
    onChange(toLocalValue(next));
  }

  function setHour(hour: number) {
    const base = selected ?? new Date();
    const next = new Date(base);
    next.setHours(hour);
    onChange(toLocalValue(next));
  }

  function setMinute(minute: number) {
    const base = selected ?? new Date();
    const next = new Date(base);
    next.setMinutes(minute);
    onChange(toLocalValue(next));
  }

  const displayValue = selected
    ? selected.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="relative flex flex-col gap-1.5" ref={containerRef}>
      {label && <label className="text-sm font-medium text-foreground">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <CalendarIcon size={16} className="shrink-0 text-muted-foreground" />
        <span className={displayValue ? "text-foreground" : "text-muted-foreground"}>
          {displayValue || "Selecionar data e hora"}
        </span>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-20 mt-1 w-72 rounded-card border border-border bg-card p-3 shadow-card">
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

          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
            <span className="text-xs font-medium text-muted-foreground">Hora</span>
            <select
              value={selected?.getHours() ?? 9}
              onChange={(e) => setHour(Number(e.target.value))}
              className="h-8 flex-1 rounded-control border border-border bg-card px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}
                </option>
              ))}
            </select>
            <span className="text-muted-foreground">:</span>
            <select
              value={selected?.getMinutes() ?? 0}
              onChange={(e) => setMinute(Number(e.target.value))}
              className="h-8 flex-1 rounded-control border border-border bg-card px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {String(m).padStart(2, "0")}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-control bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
