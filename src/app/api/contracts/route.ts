import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "인증 필요" }, { status: 401 });

  const contracts = await prisma.contract.findMany({
    include: { user: { select: { name: true, department: true } } },
    orderBy: { endDate: "asc" },
  });

  // D-30 체크
  const now = new Date();
  const enriched = contracts.map((c) => {
    const daysLeft = Math.ceil((c.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { ...c, daysLeft, isExpiringSoon: daysLeft <= 30 && daysLeft > 0 };
  });

  return NextResponse.json({ contracts: enriched });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role === "STAFF") {
    return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
  }

  const body = await req.json();

  const contract = await prisma.contract.create({
    data: {
      userId: body.userId,
      title: body.title,
      annualSalary: body.annualSalary || 0,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      memo: body.memo || "",
    },
  });

  return NextResponse.json({ contract });
}
