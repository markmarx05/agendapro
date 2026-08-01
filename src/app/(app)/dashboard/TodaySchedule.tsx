import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatTime } from "@/lib/date";
import type { DashboardEvent } from "./types";

const STATUS_LABEL: Record<DashboardEvent["status"], string> = {
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  CANCELLED: "Cancelado",
};
const STATUS_BADGE: Record<DashboardEvent["status"], "success" | "primary" | "danger"> = {
  CONFIRMED: "success",
  IN_PROGRESS: "primary",
  CANCELLED: "danger",
};

export function TodaySchedule({ events }: { events: DashboardEvent[] }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Compromissos de hoje</h3>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          {events.length} {events.length === 1 ? "evento" : "eventos"}
        </span>
      </div>
      <div className="space-y-0.5 px-3 pb-4">
        {events.length === 0 && (
          <p className="px-2 py-4 text-sm text-muted-foreground">Nenhum compromisso hoje. Aproveite!</p>
        )}
        {events.map((event) => (
          <div key={event.id} className="flex gap-3 rounded-control p-2.5 hover:bg-muted">
            <div className="w-10 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              {formatTime(new Date(event.start))}
            </div>
            <div className="mt-1 w-[3px] shrink-0 rounded-full" style={{ background: event.category.color }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium text-foreground">{event.title}</span>
                {event.status !== "CONFIRMED" && (
                  <Badge variant={STATUS_BADGE[event.status]}>{STATUS_LABEL[event.status]}</Badge>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatTime(new Date(event.start))} – {formatTime(new Date(event.end))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
