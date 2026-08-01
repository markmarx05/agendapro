import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";
import { addDays, startOfDay, startOfWeek } from "@/lib/date";
import { WORK_DAY_END_HOUR, WORK_DAY_START_HOUR } from "@/lib/workHours";

const FREE_SLOT_MIN_MS = 30 * 60 * 1000;

function countFreeSlots(events: { start: Date; end: Date }[], reference: Date): number {
  const dayStart = new Date(reference);
  dayStart.setHours(WORK_DAY_START_HOUR, 0, 0, 0);
  const dayEnd = new Date(reference);
  dayEnd.setHours(WORK_DAY_END_HOUR, 0, 0, 0);

  const busy = events
    .filter((e) => e.end > dayStart && e.start < dayEnd)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  let count = 0;
  let cursor = dayStart;
  for (const b of busy) {
    if (b.start > cursor && b.start.getTime() - cursor.getTime() >= FREE_SLOT_MIN_MS) {
      count++;
    }
    if (b.end > cursor) cursor = b.end;
  }
  if (dayEnd.getTime() - cursor.getTime() >= FREE_SLOT_MIN_MS) count++;
  return count;
}

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = addDays(todayStart, 1);
  const weekStart = startOfWeek(now);
  const weekEnd = addDays(weekStart, 7);

  const [todayEvents, weekEvents, next, tasks] = await Promise.all([
    prisma.event.findMany({
      where: { userId: user.id, start: { gte: todayStart, lt: todayEnd } },
      include: { category: true },
      orderBy: { start: "asc" },
    }),
    prisma.event.findMany({
      where: { userId: user.id, start: { gte: weekStart, lt: weekEnd } },
      include: { category: true },
      orderBy: { start: "asc" },
    }),
    prisma.event.findFirst({
      where: { userId: user.id, start: { gte: now } },
      include: { category: true },
      orderBy: { start: "asc" },
    }),
    prisma.task.findMany({
      where: { userId: user.id, done: false },
      orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
      take: 10,
    }),
  ]);

  const upcoming = weekEvents.filter((e) => e.start >= now).slice(0, 5);
  if (upcoming.length < 5) {
    const extra = await prisma.event.findMany({
      where: { userId: user.id, start: { gte: weekEnd } },
      include: { category: true },
      orderBy: { start: "asc" },
      take: 5 - upcoming.length,
    });
    upcoming.push(...extra);
  }

  const byCategoryMap = new Map<string, { name: string; color: string; ms: number }>();
  let totalMs = 0;
  for (const e of weekEvents) {
    const ms = e.end.getTime() - e.start.getTime();
    totalMs += ms;
    const existing = byCategoryMap.get(e.categoryId);
    if (existing) existing.ms += ms;
    else byCategoryMap.set(e.categoryId, { name: e.category.name, color: e.category.color, ms });
  }
  const byCategory = Array.from(byCategoryMap.values())
    .map((c) => ({
      name: c.name,
      color: c.color,
      hours: Math.round((c.ms / 3_600_000) * 10) / 10,
      pct: totalMs > 0 ? Math.round((c.ms / totalMs) * 100) : 0,
    }))
    .sort((a, b) => b.hours - a.hours);

  return NextResponse.json({
    todayCount: todayEvents.length,
    weekCount: weekEvents.length,
    next,
    freeSlotsToday: countFreeSlots(todayEvents, now),
    upcoming,
    today: todayEvents,
    weekStats: {
      totalHours: Math.round((totalMs / 3_600_000) * 10) / 10,
      byCategory,
    },
    tasks,
  });
}
