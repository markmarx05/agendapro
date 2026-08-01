"use client";

import { TimeGrid } from "./TimeGrid";
import type { CalendarEvent } from "./types";

export function DayView({ reference, events }: { reference: Date; events: CalendarEvent[] }) {
  return <TimeGrid days={[reference]} events={events} />;
}
