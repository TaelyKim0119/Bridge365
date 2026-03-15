import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
  }

  const logs = await prisma.mailLog.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { sentAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ logs });
}
