"use client";

import { Cell, Pie, PieChart } from "recharts";
import { Card } from "@/components/ui/Card";
import type { ReportsData } from "./types";

const OCCUPIED_COLOR = "#2563EB";
const FREE_COLOR = "#E2E8F0";

export function OccupiedFreeChart({ data }: { data: ReportsData }) {
  const chartData = [
    { name: "Ocupadas", value: data.occupiedHours, color: OCCUPIED_COLOR },
    { name: "Livres", value: data.freeHours, color: FREE_COLOR },
  ];
  const total = data.occupiedHours + data.freeHours;

  return (
    <Card className="p-5">
      <h3 className="mb-1 text-sm font-semibold text-foreground">Horas ocupadas x livres</h3>
      <p className="mb-3 text-xs text-muted-foreground">
        Considerando uma janela de 8h às 20h em cada dia do período.
      </p>

      {total === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nenhum dado neste período.</p>
      ) : (
        <div className="flex items-center gap-4">
          <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
            <PieChart width={130} height={130}>
              <Pie data={chartData} dataKey="value" innerRadius={44} outerRadius={62} paddingAngle={2} stroke="none">
                {chartData.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-lg font-bold text-foreground">{Math.round(total)}h</div>
              <div className="text-[11px] text-muted-foreground">Total</div>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color }} />
                <span className="flex-1 text-muted-foreground">{d.name}</span>
                <span className="font-medium tabular-nums text-foreground">{d.value}h</span>
                <span className="w-9 text-right tabular-nums text-muted-foreground/70">
                  {total > 0 ? Math.round((d.value / total) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
