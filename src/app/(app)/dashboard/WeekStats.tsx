"use client";

import { Cell, Pie, PieChart } from "recharts";
import { Card } from "@/components/ui/Card";
import type { DashboardData } from "./types";

export function WeekStats({ weekStats }: { weekStats: DashboardData["weekStats"] }) {
  const { totalHours, byCategory } = weekStats;

  return (
    <Card>
      <div className="px-5 pt-5 pb-1">
        <h3 className="text-sm font-semibold text-foreground">Estatísticas da semana</h3>
      </div>

      {byCategory.length === 0 ? (
        <p className="px-5 pb-5 pt-3 text-sm text-muted-foreground">
          Nenhum compromisso registrado nesta semana ainda.
        </p>
      ) : (
        <div className="flex items-center gap-4 px-5 pb-5 pt-2">
          <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
            <PieChart width={130} height={130}>
              <Pie data={byCategory} dataKey="hours" innerRadius={44} outerRadius={62} paddingAngle={2} stroke="none">
                {byCategory.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Pie>
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-lg font-bold text-foreground">{totalHours}h</div>
              <div className="text-[11px] text-muted-foreground">Total</div>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            {byCategory.map((c) => (
              <div key={c.name} className="flex items-center gap-2 text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c.color }} />
                <span className="flex-1 truncate text-muted-foreground">{c.name}</span>
                <span className="font-medium tabular-nums text-foreground">{c.hours}h</span>
                <span className="w-9 text-right tabular-nums text-muted-foreground/70">{c.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
