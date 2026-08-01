"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { addDays, addMonths, buildMonthGrid, formatMonthYear, isSameDay } from "@/lib/date";
import { fetchJson } from "@/lib/fetchJson";

export function MiniCalendar() {
  const [month, setMonth] = useState(() => new Date());
  const [eventDays, setEventDays] = useState<Set<string>>(new Set());
  const today = new Date();

  useEffect(() => {
    const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const gridStart = addDays(firstOfMonth, -firstOfMonth.getDay());
    const gridEnd = addDays(gridStart, 42);

    fetchJson<{ start: string }[]>(`/api/events?from=${gridStart.toISOString()}&to=${gridEnd.toISOString()}`)
      .then((events) => {
        if (!events) return;
        const days = new Set(events.map((e) => new Date(e.start).toDateString()));
        setEventDays(days);
      })
      .catch((err) => console.error("Erro ao carregar eventos do mini-calendário:", err));
  }, [month]);

  const grid = buildMonthGrid(month);

  return (
    <Card>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <button
          onClick={() => setMonth((d) => addMonths(d, -1))}
          aria-label="Mês anterior"
          className="flex h-7 w-7 items-center justify-center rounded-control text-muted-foreground hover:bg-muted"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-semibold text-foreground">{formatMonthYear(month)}</span>
        <button
          onClick={() => setMonth((d) => addMonths(d, 1))}
          aria-label="Próximo mês"
          className="flex h-7 w-7 items-center justify-center rounded-control text-muted-foreground hover:bg-muted"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="px-3 pb-4">
        <div className="mb-1 grid grid-cols-7">
          {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
            <div key={i} className="py-1 text-center text-[11px] font-medium text-muted-foreground">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {grid.map(({ date, isCurrentMonth }) => {
            const isToday = isSameDay(date, today);
            const hasEvent = eventDays.has(date.toDateString());
            return (
              <div key={date.toISOString()} className="mx-auto flex flex-col items-center">
                <span
                  className={
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs " +
                    (isToday
                      ? "bg-primary font-semibold text-primary-foreground"
                      : isCurrentMonth
                        ? "text-foreground"
                        : "text-muted-foreground/40")
                  }
                >
                  {date.getDate()}
                </span>
                <span
                  className="mt-0.5 h-1 w-1 rounded-full"
                  style={{ background: hasEvent && !isToday ? "#2563EB" : "transparent" }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="border-t border-border px-5 py-3 text-center">
        <Link href="/calendario" className="text-xs font-medium text-primary">
          Abrir calendário completo
        </Link>
      </div>
    </Card>
  );
}
