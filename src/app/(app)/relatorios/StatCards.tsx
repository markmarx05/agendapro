import { CheckCircle2, Clock, TrendingUp, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { withAlpha } from "@/lib/color";
import type { ReportsData } from "./types";

export function StatCards({ data }: { data: ReportsData }) {
  const cards = [
    {
      icon: Clock,
      tint: "#2563EB",
      label: "Horas ocupadas",
      value: `${data.occupiedHours}h`,
    },
    {
      icon: Clock,
      tint: "#F59E0B",
      label: "Horas livres",
      value: `${data.freeHours}h`,
    },
    {
      icon: CheckCircle2,
      tint: "#10B981",
      label: "Concluídos",
      value: String(data.completed),
    },
    {
      icon: XCircle,
      tint: "#EF4444",
      label: "Cancelamentos",
      value: String(data.cancelled),
    },
    {
      icon: TrendingUp,
      tint: "#7C3AED",
      label: "Produtividade",
      value: data.productivity === null ? "—" : `${data.productivity}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
          </Card>
        );
      })}
    </div>
  );
}
