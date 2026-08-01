export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  status: "CONFIRMED" | "IN_PROGRESS" | "CANCELLED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  category: { id: string; name: string; color: string };
};
