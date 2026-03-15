import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "인증 필요" }, { status: 401 });

  const where = user.role === "STAFF" ? { userId: user.id } : {};
  const requests = await prisma.leaveRequest.findMany({
    where,
    include: { user: { select: { name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "인증 필요" }, { status: 401 });

  const { type, startDate, endDate, days, reason } = await req.json();

  const balance = await prisma.leaveBalance.findUnique({ where: { userId: user.id } });
  if (balance && balance.remainDays < days) {
    return NextResponse.json({ error: "잔여 연차가 부족합니다" }, { status: 400 });
  }

  const request = await prisma.leaveRequest.create({
    data: {
      userId: user.id,
      type,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      days: Number(days),
      reason: reason || "",
    },
  });

  return NextResponse.json({ request });
}
