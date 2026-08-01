"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { addDays, addMonths, formatMonthYear, formatWeekRange, startOfWeek } from "@/lib/date";
import { fetchJson } from "@/lib/fetchJson";
import { StatCards } from "./StatCards";
import { OccupiedFreeChart } from "./OccupiedFreeChart";
import { CategoryChart } from "./CategoryChart";
import type { Period, ReportsData } from "./types";

function periodLabel(period: Period, reference: Date): string {
  if (period === "week") {
    const start = startOfWeek(reference);
    return formatWeekRange(start, addDays(start, 6));
  }
  return formatMonthYear(reference);
}

export default function RelatoriosPage() {
  const [period, setPeriod] = useState<Period>("week");
  const [reference, setReference] = useState(() => new Date());
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => {
    setData(null);
    const params = new URLSearchParams({ period, date: reference.toISOString() });
    fetchJson<ReportsData>(`/api/reports?${params.toString()}`)
      .then((result) => {
        if (result) setData(result);
      })
      .catch((err) => console.error("Erro ao carregar relatórios:", err));
  }, [period, reference]);

  function shift(amount: number) {
    if (period === "week") setReference((d) => addDays(d, amount * 7));
    else setReference((d) => addMonths(d, amount));
  }

  function goToday() {
    setReference(new Date());
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-foreground">Relatórios</h2>
        <p className="text-sm text-muted-foreground">Acompanhe seu tempo e sua produtividade.</p>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => shift(-1)}
              aria-label="Período anterior"
              className="flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => shift(1)}
              aria-label="Próximo período"
              className="flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={goToday}
              className="ml-1 rounded-control bg-muted px-2.5 py-1 text-xs font-medium text-foreground hover:bg-border/40"
            >
              Hoje
            </button>
            <span className="ml-2 text-sm font-semibold text-foreground">{periodLabel(period, reference)}</span>
          </div>

          <div className="flex gap-1 rounded-control bg-muted p-1">
            {(["week", "month"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={
                  "rounded-control px-3 py-1 text-xs font-medium transition-colors " +
                  (period === p
                    ? "bg-card text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground")
                }
              >
                {p === "week" ? "Semana" : "Mês"}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {data === null ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <>
          <StatCards data={data} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <OccupiedFreeChart data={data} />
            <CategoryChart data={data} />
          </div>
        </>
      )}
    </div>
  );
}
