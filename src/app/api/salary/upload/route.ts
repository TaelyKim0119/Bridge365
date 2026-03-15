import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) {
    return NextResponse.json({ error: "파일이 없습니다" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

  const results: Array<{ name: string; email: string; netSalary: number; status: string }> = [];

  for (const row of rows) {
    const email = String(row["이메일"] || row["email"] || "").trim();
    const name = String(row["이름"] || row["name"] || "").trim();
    const baseSalary = Number(row["기본급"] || row["baseSalary"] || 0);
    const bonus = Number(row["상여"] || row["bonus"] || 0);
    const deductions = Number(row["공제"] || row["deductions"] || 0);
    const netSalary = baseSalary + bonus - deductions;

    if (!email) continue;

    const employee = await prisma.user.findUnique({ where: { email } });
    if (!employee) {
      results.push({ name, email, netSalary, status: "NOT_FOUND" });
      continue;
    }

    const now = new Date();
    await prisma.salaryHistory.create({
      data: {
        userId: employee.id,
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        baseSalary,
        bonus,
        deductions,
        netSalary,
      },
    });

    results.push({ name: employee.name, email, netSalary, status: "OK" });
  }

  return NextResponse.json({ results, count: results.length });
}
