"use client";

import { addDays, startOfWeek } from "@/lib/date";
import { TimeGrid } from "./TimeGrid";
import type { CalendarEvent } from "./types";

export function WeekView({ reference, events }: { reference: Date; events: CalendarEvent[] }) {
  const start = startOfWeek(reference);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return <TimeGrid days={days} events={events} />;
}
