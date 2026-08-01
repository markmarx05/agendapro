"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import type { ReportsData } from "./types";

export function CategoryChart({ data }: { data: ReportsData }) {
  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-foreground">Eventos por categoria</h3>

      {data.byCategory.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nenhum compromisso neste período.</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.byCategory} margin={{ left: -20 }}>
            <XAxis
              dataKey="name"
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--foreground)" }}
              formatter={(value) => {
                const count = typeof value === "number" ? value : Number(value);
                return [`${count} evento${count === 1 ? "" : "s"}`, ""];
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.byCategory.map((c) => (
                <Cell key={c.name} fill={c.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
