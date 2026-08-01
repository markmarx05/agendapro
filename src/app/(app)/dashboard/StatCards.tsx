import { Calendar, CalendarCheck, CalendarDays, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { withAlpha } from "@/lib/color";
import { formatTime } from "@/lib/date";
import type { DashboardData } from "./types";

export function StatCards({ data }: { data: DashboardData }) {
  const cards = [
    {
      icon: Calendar,
      tint: "#2563EB",
      label: "Eventos hoje",
      value: String(data.todayCount),
      sub: data.todayCount === 0 ? "Nenhum compromisso hoje" : "Confira a agenda de hoje",
    },
    {
      icon: CalendarDays,
      tint: "#7C3AED",
      label: "Eventos da semana",
      value: String(data.weekCount),
      sub: "Domingo a sábado",
    },
    {
      icon: CalendarCheck,
      tint: "#10B981",
      label: "Próximo compromisso",
      value: data.next ? formatTime(new Date(data.next.start)) : "—",
      sub: data.next ? data.next.title : "Nenhum compromisso futuro",
    },
    {
      icon: Clock,
      tint: "#F59E0B",
      label: "Horários livres",
      value: String(data.freeSlotsToday),
      sub: "Hoje, entre 8h e 20h",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.label} className="p-4">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-control"
              style={{ background: withAlpha(c.tint, "1a") }}
            >
              <Icon size={20} color={c.tint} />
            </div>
            <div className="mt-3 text-sm text-muted-foreground">{c.label}</div>
            <div className="mt-0.5 text-2xl font-bold text-foreground">{c.value}</div>
            <div className="mt-1 truncate text-xs text-muted-foreground">{c.sub}</div>
          </Card>
        );
      })}
    </div>
  );
}
