"use client";

import { formatTime, isSameDay } from "@/lib/date";
import { withAlpha } from "@/lib/color";
import type { CalendarEvent } from "./types";

const HOUR_HEIGHT = 48; // px por hora
const HOURS = Array.from({ length: 24 }, (_, i) => i);

type Positioned = { event: CalendarEvent; col: number; totalCols: number };

// Coloca compromissos que se sobrepõem em colunas lado a lado, em vez de um em cima do outro.
function layoutDayEvents(dayEvents: CalendarEvent[]): Positioned[] {
  const sorted = [...dayEvents].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  const columnEnds: number[] = [];

  const placed = sorted.map((event) => {
    const start = new Date(event.start).getTime();
    const end = new Date(event.end).getTime();
    let col = columnEnds.findIndex((endTime) => endTime <= start);
    if (col === -1) {
      col = columnEnds.length;
      columnEnds.push(end);
    } else {
      columnEnds[col] = end;
    }
    return { event, col };
  });

  const totalCols = columnEnds.length || 1;
  return placed.map((p) => ({ ...p, totalCols }));
}

function minutesFromMidnight(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function TimeGrid({ days, events }: { days: Date[]; events: CalendarEvent[] }) {
  const now = new Date();

  return (
    <div className="overflow-x-auto">
      <div className="flex">
        <div className="w-14 shrink-0" />
        {days.map((day) => {
          const isToday = isSameDay(day, now);
          return (
            <div key={day.toISOString()} className="min-w-[110px] flex-1 border-l border-border py-1 text-center">
              <div className="text-[11px] text-muted-foreground">
                {day.toLocaleDateString("pt-BR", { weekday: "short" }).toUpperCase().replace(".", "")}
              </div>
              <div className={"text-sm font-semibold " + (isToday ? "text-primary" : "text-foreground")}>
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex">
        <div className="w-14 shrink-0">
          {HOURS.map((h) => (
            <div key={h} style={{ height: HOUR_HEIGHT }} className="pr-2 text-right text-[11px] text-muted-foreground">
              {String(h).padStart(2, "0")}:00
            </div>
          ))}
        </div>

        {days.map((day) => {
          const dayEvents = events.filter((e) => isSameDay(new Date(e.start), day));
          const positioned = layoutDayEvents(dayEvents);
          const isToday = isSameDay(day, now);

          return (
            <div
              key={day.toISOString()}
              className="relative min-w-[110px] flex-1 border-l border-border"
              style={{ height: HOUR_HEIGHT * 24 }}
            >
              {HOURS.map((h) => (
                <div key={h} className="border-t border-border" style={{ height: HOUR_HEIGHT }} />
              ))}

              {isToday && (
                <div
                  className="absolute left-0 right-0 z-10 border-t-2 border-danger"
                  style={{ top: (minutesFromMidnight(now) / 60) * HOUR_HEIGHT }}
                />
              )}

              {positioned.map(({ event, col, totalCols }) => {
                const start = new Date(event.start);
                const end = new Date(event.end);
                const top = (minutesFromMidnight(start) / 60) * HOUR_HEIGHT;
                const height = Math.max(((end.getTime() - start.getTime()) / 3_600_000) * HOUR_HEIGHT, 20);
                const width = 100 / totalCols;

                return (
                  <div
                    key={event.id}
                    title={`${formatTime(start)}–${formatTime(end)} ${event.title}`}
                    className="absolute overflow-hidden rounded px-1.5 py-0.5 text-[11px] leading-tight"
                    style={{
                      top,
                      height,
                      left: `${col * width}%`,
                      width: `calc(${width}% - 2px)`,
                      background: withAlpha(event.category.color),
                      color: event.category.color,
                      borderLeft: `2px solid ${event.category.color}`,
                    }}
                  >
                    <div className="truncate font-semibold">
                      {formatTime(start)} {event.title}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
