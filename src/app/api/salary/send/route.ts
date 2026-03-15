import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
  }

  const { userIds, year, month } = await req.json();

  const results = [];

  for (const userId of userIds as number[]) {
    const employee = await prisma.user.findUnique({ where: { id: userId } });
    const salary = await prisma.salaryHistory.findFirst({
      where: { userId, year, month },
    });

    if (!employee || !salary) {
      results.push({ userId, status: "FAILED", reason: "데이터 없음" });
      continue;
    }

    // 실제 메일 발송 대신 로그 기록 (SMTP 연동 시 여기에 nodemailer 추가)
    await prisma.mailLog.create({
      data: {
        userId: employee.id,
        subject: `${year}년 ${month}월 급여명세서`,
        status: "SENT",
      },
    });

    results.push({ userId, name: employee.name, email: employee.email, status: "SENT" });
  }

  return NextResponse.json({ results });
}
