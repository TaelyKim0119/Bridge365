import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "인증 필요" }, { status: 401 });

  const employees = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      joinDate: true,
    },
    orderBy: { name: "asc" },
  });

  // 연봉 히스토리
  const salaryData = await prisma.annualSalary.findMany({
    orderBy: [{ userId: "asc" }, { year: "asc" }],
  });

  return NextResponse.json({ employees, salaryData });
}
