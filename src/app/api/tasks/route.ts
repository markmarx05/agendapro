import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";
import { taskSchema } from "@/lib/validation/task";

export async function GET(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const filter = new URL(request.url).searchParams.get("filter");
  const where =
    filter === "done" ? { userId: user.id, done: true } : filter === "all" ? { userId: user.id } : { userId: user.id, done: false };

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const parsed = taskSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      userId: user.id,
    },
  });
  return NextResponse.json(task, { status: 201 });
}
