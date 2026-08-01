import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";

// Marca o lembrete como visto, pra ele parar de aparecer no sininho.
export async function PATCH(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.notification.findFirst({
    where: { id, event: { userId: user.id } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Lembrete não encontrado", code: "NOT_FOUND" }, { status: 404 });
  }

  const notification = await prisma.notification.update({ where: { id }, data: { sent: true } });
  return NextResponse.json(notification);
}
