"use client";

import { buildMonthGrid, formatTime, isSameDay, weekdayLabels } from "@/lib/date";
import { withAlpha } from "@/lib/color";
import type { CalendarEvent } from "./types";

const MAX_VISIBLE = 3;

export function MonthView({
  reference,
  events,
}: {
  reference: Date;
  events: CalendarEvent[];
}) {
  const grid = buildMonthGrid(reference);
  const today = new Date();

  function eventsForDay(day: Date) {
    return events
      .filter((e) => isSameDay(new Date(e.start), day))
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }

  return (
    <div>
      <div className="grid grid-cols-7">
        {weekdayLabels().map((label) => (
          <div key={label} className="border-b border-border py-2 text-center text-xs font-medium text-muted-foreground">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
        {grid.map(({ date, isCurrentMonth }) => {
          const dayEvents = eventsForDay(date);
          const visible = dayEvents.slice(0, MAX_VISIBLE);
          const hiddenCount = dayEvents.length - visible.length;
          const isToday = isSameDay(date, today);

          return (
            <div
              key={date.toISOString()}
              className="min-h-[110px] border-b border-r border-border p-1.5"
            >
              <span
                className={
                  "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs " +
                  (isToday
                    ? "bg-primary font-semibold text-primary-foreground"
                    : isCurrentMonth
                      ? "text-foreground"
                      : "text-muted-foreground/40")
                }
              >
                {date.getDate()}
              </span>

              <div className="mt-1 space-y-0.5">
                {visible.map((event) => (
                  <div
                    key={event.id}
                    title={`${formatTime(new Date(event.start))} ${event.title}`}
                    className="truncate rounded px-1 py-0.5 text-[11px] font-medium"
                    style={{ background: withAlpha(event.category.color), color: event.category.color }}
                  >
                    {formatTime(new Date(event.start))} {event.title}
                  </div>
                ))}
                {hiddenCount > 0 && (
                  <div className="px-1 text-[11px] text-muted-foreground">+{hiddenCount} mais</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
