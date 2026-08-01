import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/requireUser";

// Lembretes que já venceram (sendAt <= agora) e ainda não foram vistos.
export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const notifications = await prisma.notification.findMany({
    where: {
      sent: false,
      sendAt: { lte: new Date() },
      event: { userId: user.id },
    },
    include: { event: { select: { id: true, title: true, start: true } } },
    orderBy: { sendAt: "asc" },
  });

  return NextResponse.json(notifications);
}
