import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("admin123", 10);

  // 관리자
  const admin = await prisma.user.upsert({
    where: { email: "admin@bridge365.com" },
    update: {},
    create: {
      email: "admin@bridge365.com",
      password: hash,
      name: "관리자",
      role: "ADMIN",
      department: "경영지원",
      joinDate: new Date("2020-03-01"),
    },
  });

  // 차장
  const manager = await prisma.user.upsert({
    where: { email: "manager@bridge365.com" },
    update: {},
    create: {
      email: "manager@bridge365.com",
      password: await bcrypt.hash("manager123", 10),
      name: "김차장",
      role: "MANAGER",
      department: "개발팀",
      joinDate: new Date("2021-05-15"),
    },
  });

  // 직원들
  const staffData = [
    { email: "hong@bridge365.com", name: "홍길동", department: "개발팀", joinDate: "2022-01-10" },
    { email: "kim@bridge365.com", name: "김영희", department: "디자인팀", joinDate: "2022-06-01" },
    { email: "lee@bridge365.com", name: "이철수", department: "마케팅팀", joinDate: "2023-03-15" },
    { email: "park@bridge365.com", name: "박지민", department: "개발팀", joinDate: "2023-09-01" },
  ];

  const staffPassword = await bcrypt.hash("staff123", 10);

  for (const s of staffData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        password: staffPassword,
        name: s.name,
        role: "STAFF",
        department: s.department,
        joinDate: new Date(s.joinDate),
      },
    });

    // 연차 잔여
    await prisma.leaveBalance.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        year: 2026,
        totalDays: 15,
        usedDays: Math.floor(Math.random() * 5),
        remainDays: 15 - Math.floor(Math.random() * 5),
      },
    });

    // 연봉 히스토리
    const baseAmount = 35000000 + Math.floor(Math.random() * 15000000);
    for (let y = 2023; y <= 2026; y++) {
      await prisma.annualSalary.create({
        data: {
          userId: user.id,
          year: y,
          amount: baseAmount + (y - 2023) * 2000000,
          note: y === 2023 ? "입사 시 연봉" : "연봉 인상",
        },
      });
    }

    // 계약서
    await prisma.contract.create({
      data: {
        userId: user.id,
        title: `${s.name} 근로계약서 (2026)`,
        annualSalary: baseAmount + 6000000,
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-12-31"),
        memo: "",
      },
    });
  }

  // 관리자, 차장 연차
  for (const u of [admin, manager]) {
    await prisma.leaveBalance.upsert({
      where: { userId: u.id },
      update: {},
      create: {
        userId: u.id,
        year: 2026,
        totalDays: u.role === "ADMIN" ? 20 : 17,
        usedDays: 3,
        remainDays: u.role === "ADMIN" ? 17 : 14,
      },
    });
  }

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
