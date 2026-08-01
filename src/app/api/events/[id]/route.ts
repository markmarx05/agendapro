import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";
import { eventSchema, parseParticipantEmails, REMINDER_MINUTES } from "@/lib/validation/event";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const existing = await prisma.event.findFirst({ where: { id, userId: user.id } });
  if (!existing) {
    return NextResponse.json({ error: "Compromisso não encontrado", code: "NOT_FOUND" }, { status: 404 });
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

  // Substitui participantes e lembretes por completo (mais simples que comparar quem mudou).
  const event = await prisma.event.update({
    where: { id },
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
      participants: {
        deleteMany: {},
        create: emails.map((email) => ({ email })),
      },
      notifications: {
        deleteMany: {},
        create: reminders.map((minutes) => ({
          type: "PUSH",
          sendAt: new Date(start.getTime() - minutes * 60_000),
        })),
      },
    },
    include: { category: true, participants: true, notifications: true },
  });

  return NextResponse.json(event);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.event.findFirst({ where: { id, userId: user.id } });
  if (!existing) {
    return NextResponse.json({ error: "Compromisso não encontrado", code: "NOT_FOUND" }, { status: 404 });
  }

  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
