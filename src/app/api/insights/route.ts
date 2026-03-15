import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "관리자 권한 필요" }, { status: 403 });
  }

  const now = new Date();

  // 1. 만료 임박 계약
  const expiringContracts = await prisma.contract.findMany({
    where: {
      endDate: {
        lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        gte: now,
      },
    },
    include: { user: { select: { name: true, department: true } } },
  });

  // 2. 연차 소진율 낮은 직원
  const balances = await prisma.leaveBalance.findMany();
  const users = await prisma.user.findMany({ select: { id: true, name: true, department: true } });
  const userMap = new Map(users.map((u) => [u.id, u]));

  const lowUsage = balances
    .filter((b) => b.totalDays > 0 && b.usedDays / b.totalDays < 0.3)
    .map((b) => ({ ...b, user: userMap.get(b.userId) }));

  // 3. 대기 중 연차 요청
  const pendingLeaves = await prisma.leaveRequest.count({ where: { status: "PENDING" } });

  // 4. 전체 직원 수
  const totalEmployees = await prisma.user.count();

  // 5. 이번 달 급여 발송 현황
  const mailsSentThisMonth = await prisma.mailLog.count({
    where: {
      sentAt: {
        gte: new Date(now.getFullYear(), now.getMonth(), 1),
      },
    },
  });

  return NextResponse.json({
    expiringContracts,
    lowUsage,
    pendingLeaves,
    totalEmployees,
    mailsSentThisMonth,
  });
}
