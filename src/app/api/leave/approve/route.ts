import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role === "STAFF") {
    return NextResponse.json({ error: "승인 권한이 없습니다" }, { status: 403 });
  }

  const { requestId, action } = await req.json(); // action: "APPROVED" | "REJECTED"

  const leaveReq = await prisma.leaveRequest.findUnique({ where: { id: requestId } });
  if (!leaveReq) {
    return NextResponse.json({ error: "요청을 찾을 수 없습니다" }, { status: 404 });
  }

  const updated = await prisma.leaveRequest.update({
    where: { id: requestId },
    data: {
      status: action,
      approvedBy: user.name,
    },
  });

  // 승인 시 연차 차감
  if (action === "APPROVED") {
    await prisma.leaveBalance.update({
      where: { userId: leaveReq.userId },
      data: {
        usedDays: { increment: leaveReq.days },
        remainDays: { decrement: leaveReq.days },
      },
    });
  }

  return NextResponse.json({ request: updated });
}
