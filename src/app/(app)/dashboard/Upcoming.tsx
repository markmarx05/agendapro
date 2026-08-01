import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDayShort, formatTime, isSameDay } from "@/lib/date";
import type { DashboardEvent } from "./types";

export function Upcoming({ events }: { events: DashboardEvent[] }) {
  const today = new Date();

  return (
    <Card>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Próximos compromissos</h3>
        <Link href="/compromissos" className="text-xs font-medium text-primary">
          Ver todos
        </Link>
      </div>
      <div className="space-y-1 px-3 pb-4">
        {events.length === 0 && (
          <p className="px-2 py-4 text-sm text-muted-foreground">Nenhum compromisso agendado.</p>
        )}
        {events.map((event) => {
          const start = new Date(event.start);
          const whenLabel = isSameDay(start, today) ? formatTime(start) : formatDayShort(start);
          return (
            <div key={event.id} className="flex items-center gap-3 rounded-control p-2.5 hover:bg-muted">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: event.category.color }} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-foreground">{event.title}</div>
                <div className="text-xs text-muted-foreground">{whenLabel}</div>
              </div>
              <Badge variant="neutral" style={{ background: `${event.category.color}22`, color: event.category.color }}>
                {event.category.name}
              </Badge>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
