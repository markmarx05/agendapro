"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  addDays,
  addMonths,
  formatDayLong,
  formatMonthYear,
  formatWeekRange,
  startOfDay,
  startOfWeek,
} from "@/lib/date";
import { fetchJson } from "@/lib/fetchJson";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";
import { DayView } from "./DayView";
import { AgendaView } from "./AgendaView";
import type { CalendarEvent } from "./types";

type View = "month" | "week" | "day" | "agenda";

const VIEWS: { key: View; label: string }[] = [
  { key: "month", label: "Mês" },
  { key: "week", label: "Semana" },
  { key: "day", label: "Dia" },
  { key: "agenda", label: "Agenda" },
];

const AGENDA_WINDOW_DAYS = 30;

function rangeForView(view: View, reference: Date): { from: Date; to: Date } {
  if (view === "month") {
    const firstOfMonth = new Date(reference.getFullYear(), reference.getMonth(), 1);
    const gridStart = addDays(firstOfMonth, -firstOfMonth.getDay());
    return { from: gridStart, to: addDays(gridStart, 42) };
  }
  if (view === "week") {
    const start = startOfWeek(reference);
    return { from: start, to: addDays(start, 7) };
  }
  if (view === "day") {
    const start = startOfDay(reference);
    return { from: start, to: addDays(start, 1) };
  }
  const start = startOfDay(reference);
  return { from: start, to: addDays(start, AGENDA_WINDOW_DAYS) };
}

function periodLabel(view: View, reference: Date): string {
  if (view === "month") return formatMonthYear(reference);
  if (view === "week") {
    const start = startOfWeek(reference);
    return formatWeekRange(start, addDays(start, 6));
  }
  if (view === "day") return formatDayLong(reference);
  return `Próximos ${AGENDA_WINDOW_DAYS} dias a partir de ${formatDayLong(reference)}`;
}

export default function CalendarioPage() {
  const [view, setView] = useState<View>("month");
  const [reference, setReference] = useState(() => new Date());
  const [events, setEvents] = useState<CalendarEvent[] | null>(null);

  useEffect(() => {
    const { from, to } = rangeForView(view, reference);
    setEvents(null);
    fetchJson<CalendarEvent[]>(`/api/events?from=${from.toISOString()}&to=${to.toISOString()}`)
      .then((result) => {
        if (result) setEvents(result);
      })
      .catch((err) => console.error("Erro ao carregar compromissos do calendário:", err));
  }, [view, reference]);

  function shift(amount: number) {
    if (view === "month") setReference((d) => addMonths(d, amount));
    else if (view === "week") setReference((d) => addDays(d, amount * 7));
    else if (view === "day") setReference((d) => addDays(d, amount));
    else setReference((d) => addDays(d, amount * AGENDA_WINDOW_DAYS));
  }

  function goToday() {
    setReference(new Date());
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">Calendário</h2>
          <p className="text-sm text-muted-foreground">Visualize seus compromissos.</p>
        </div>
        <Link href="/compromissos">
          <Button>
            <Plus size={16} /> Novo compromisso
          </Button>
        </Link>
      </div>

      <Card className="p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => shift(-1)}
              aria-label="Período anterior"
              className="flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => shift(1)}
              aria-label="Próximo período"
              className="flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={goToday}
              className="ml-1 rounded-control bg-muted px-2.5 py-1 text-xs font-medium text-foreground hover:bg-border/40"
            >
              Hoje
            </button>
            <span className="ml-2 text-sm font-semibold text-foreground">{periodLabel(view, reference)}</span>
          </div>

          <div className="flex gap-1 rounded-control bg-muted p-1">
            {VIEWS.map((v) => (
              <button
                key={v.key}
                onClick={() => setView(v.key)}
                className={
                  "rounded-control px-3 py-1 text-xs font-medium transition-colors " +
                  (view === v.key
                    ? "bg-card text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground")
                }
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {events === null ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Carregando...</p>
        ) : (
          <>
            {view === "month" && <MonthView reference={reference} events={events} />}
            {view === "week" && <WeekView reference={reference} events={events} />}
            {view === "day" && <DayView reference={reference} events={events} />}
            {view === "agenda" && <AgendaView events={events} />}
          </>
        )}
      </Card>
    </div>
  );
}
