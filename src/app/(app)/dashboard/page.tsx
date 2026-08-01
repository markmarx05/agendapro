"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "@/lib/fetchJson";
import { StatCards } from "./StatCards";
import { Upcoming } from "./Upcoming";
import { MiniCalendar } from "./MiniCalendar";
import { TodaySchedule } from "./TodaySchedule";
import { Tasks } from "./Tasks";
import { WeekStats } from "./WeekStats";
import type { DashboardData } from "./types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  const load = useCallback(() => {
    fetchJson<DashboardData>("/api/dashboard")
      .then((result) => {
        if (result) setData(result);
      })
      .catch((err) => console.error("Erro ao carregar o dashboard:", err));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Carregando...</p>;
  }

  return (
    <div className="space-y-4">
      <StatCards data={data} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Upcoming events={data.upcoming} />
        <MiniCalendar />
        <TodaySchedule events={data.today} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Tasks tasks={data.tasks} onChanged={load} />
        <WeekStats weekStats={data.weekStats} />
      </div>
    </div>
  );
}
