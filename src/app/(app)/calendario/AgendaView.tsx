"use client";

import { addDays, formatDayShort, formatTime, isSameDay } from "@/lib/date";
import { Badge } from "@/components/ui/Badge";
import type { CalendarEvent } from "./types";

const STATUS_LABEL = {
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  CANCELLED: "Cancelado",
} as const;

const STATUS_BADGE = {
  CONFIRMED: "success",
  IN_PROGRESS: "primary",
  CANCELLED: "danger",
} as const;

export function AgendaView({ events }: { events: CalendarEvent[] }) {
  const today = new Date();
  const tomorrow = addDays(today, 1);

  const sorted = [...events].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

  if (sorted.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        Nenhum compromisso nos próximos 30 dias.
      </p>
    );
  }

  const groups: { day: Date; items: CalendarEvent[] }[] = [];
  for (const event of sorted) {
    const day = new Date(event.start);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && isSameDay(lastGroup.day, day)) {
      lastGroup.items.push(event);
    } else {
      groups.push({ day, items: [event] });
    }
  }

  return (
    <div className="space-y-5">
      {groups.map(({ day, items }) => {
        const label = isSameDay(day, today) ? "Hoje" : isSameDay(day, tomorrow) ? "Amanhã" : formatDayShort(day);
        return (
          <div key={day.toISOString()}>
            <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{label}</h4>
            <div className="space-y-1">
              {items.map((event) => (
                <div key={event.id} className="flex items-center gap-3 rounded-control px-2 py-2.5 hover:bg-muted">
                  <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: event.category.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">{event.title}</span>
                      <Badge variant={STATUS_BADGE[event.status]}>{STATUS_LABEL[event.status]}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTime(new Date(event.start))} – {formatTime(new Date(event.end))} · {event.category.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
