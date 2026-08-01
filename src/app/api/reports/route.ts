import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";
import { addDays, startOfDay, startOfWeek } from "@/lib/date";
import { WORK_HOURS_PER_DAY } from "@/lib/workHours";

type Period = "week" | "month";

function rangeForPeriod(period: Period, reference: Date): { from: Date; to: Date; days: number } {
  if (period === "week") {
    const from = startOfWeek(reference);
    return { from, to: addDays(from, 7), days: 7 };
  }
  const from = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const to = new Date(reference.getFullYear(), reference.getMonth() + 1, 1);
  const days = Math.round((to.getTime() - from.getTime()) / 86_400_000);
  return { from, to, days };
}

export async function GET(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const period: Period = searchParams.get("period") === "month" ? "month" : "week";
  const dateParam = searchParams.get("date");
  const reference = dateParam && !Number.isNaN(new Date(dateParam).getTime()) ? new Date(dateParam) : new Date();

  const { from, to, days } = rangeForPeriod(period, reference);

  const events = await prisma.event.findMany({
    where: { userId: user.id, start: { gte: from, lt: to } },
    include: { category: true },
    orderBy: { start: "asc" },
  });

  const now = new Date();
  let occupiedMs = 0;
  let completed = 0;
  let cancelled = 0;
  const byCategoryMap = new Map<string, { name: string; color: string; count: number; ms: number }>();

  for (const e of events) {
    const ms = e.end.getTime() - e.start.getTime();
    occupiedMs += ms;

    if (e.status === "CANCELLED") cancelled++;
    else if (e.end <= now) completed++;

    const existing = byCategoryMap.get(e.categoryId);
    if (existing) {
      existing.count++;
      existing.ms += ms;
    } else {
      byCategoryMap.set(e.categoryId, { name: e.category.name, color: e.category.color, count: 1, ms });
    }
  }

  const occupiedHours = Math.round((occupiedMs / 3_600_000) * 10) / 10;
  const totalCapacityHours = days * WORK_HOURS_PER_DAY;
  const freeHours = Math.max(Math.round((totalCapacityHours - occupiedHours) * 10) / 10, 0);

  const byCategory = Array.from(byCategoryMap.values())
    .map((c) => ({
      name: c.name,
      color: c.color,
      count: c.count,
      hours: Math.round((c.ms / 3_600_000) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count);

  const resolved = completed + cancelled;
  const productivity = resolved > 0 ? Math.round((completed / resolved) * 1000) / 10 : null;

  return NextResponse.json({
    period,
    from: from.toISOString(),
    to: to.toISOString(),
    occupiedHours,
    freeHours,
    totalCapacityHours,
    completed,
    cancelled,
    productivity,
    byCategory,
  });
}
