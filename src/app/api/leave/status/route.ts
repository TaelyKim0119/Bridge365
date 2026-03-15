import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "인증 필요" }, { status: 401 });

  // 전체 연차 현황
  const balances = await prisma.leaveBalance.findMany();

  // 유저 정보와 합치기
  const users = await prisma.user.findMany({
    select: { id: true, name: true, department: true },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  const statusList = balances.map((b) => ({
    ...b,
    user: userMap.get(b.userId),
  }));

  // 승인된 연차 목록 (캘린더용)
  const approvedLeaves = await prisma.leaveRequest.findMany({
    where: { status: "APPROVED" },
    include: { user: { select: { name: true, department: true } } },
    orderBy: { startDate: "asc" },
  });

  return NextResponse.json({ statusList, approvedLeaves });
}
