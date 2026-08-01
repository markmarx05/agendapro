import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";
import { eventSchema, parseParticipantEmails, REMINDER_MINUTES } from "@/lib/validation/event";

const VALID_STATUS = ["CONFIRMED", "IN_PROGRESS", "CANCELLED"] as const;
const VALID_PRIORITY = ["LOW", "MEDIUM", "HIGH"] as const;

export async function GET(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const q = searchParams.get("q")?.trim();
  const isValidStatus = (s: string): s is (typeof VALID_STATUS)[number] =>
    (VALID_STATUS as readonly string[]).includes(s);
  const isValidPriority = (p: string): p is (typeof VALID_PRIORITY)[number] =>
    (VALID_PRIORITY as readonly string[]).includes(p);

  const searchFilter: Prisma.EventWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { category: { name: { contains: q, mode: "insensitive" } } },
          { participants: { some: { email: { contains: q, mode: "insensitive" } } } },
        ],
      }
    : {};

  const events = await prisma.event.findMany({
    where: {
      userId: user.id,
      ...(from || to
        ? {
            start: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
      ...(category ? { categoryId: category } : {}),
      ...(status && isValidStatus(status) ? { status } : {}),
      ...(priority && isValidPriority(priority) ? { priority } : {}),
      ...searchFilter,
    },
    include: { category: true, participants: true, notifications: true },
    orderBy: { start: "asc" },
  });

  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const category = await prisma.category.findFirst({
    where: { id: parsed.data.categoryId, userId: user.id },
  });
  if (!category) {
    return NextResponse.json({ error: "Categoria inválida", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const emails = parseParticipantEmails(parsed.data.participants);
  const start = new Date(parsed.data.start);
  const reminders = parsed.data.reminders.filter((m) => (REMINDER_MINUTES as number[]).includes(m));

  const event = await prisma.event.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      location: parsed.data.location || null,
      start,
      end: new Date(parsed.data.end),
      status: parsed.data.status,
      priority: parsed.data.priority,
      color: parsed.data.color || null,
      categoryId: parsed.data.categoryId,
      userId: user.id,
      participants: { create: emails.map((email) => ({ email })) },
      notifications: {
        create: reminders.map((minutes) => ({
          type: "PUSH",
          sendAt: new Date(start.getTime() - minutes * 60_000),
        })),
      },
    },
    include: { category: true, participants: true, notifications: true },
  });

  return NextResponse.json(event, { status: 201 });
}
