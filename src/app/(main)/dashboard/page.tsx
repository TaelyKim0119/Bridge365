"use client";

import { useEffect, useState } from "react";
import { Users, CalendarDays, FileText, Mail, AlertTriangle, Clock } from "lucide-react";

interface InsightData {
  totalEmployees: number;
  pendingLeaves: number;
  mailsSentThisMonth: number;
  expiringContracts: Array<{ id: number; title: string; endDate: string; daysLeft?: number; user: { name: string } }>;
  lowUsage: Array<{ userId: number; usedDays: number; totalDays: number; user: { name: string } }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<InsightData | null>(null);

  useEffect(() => {
    fetch("/api/insights")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return <div className="flex items-center justify-center h-64 text-gray-500">로딩 중...</div>;
  }

  const cards = [
    { label: "전체 직원", value: data.totalEmployees, icon: Users, color: "bg-blue-500" },
    { label: "대기 중 연차", value: data.pendingLeaves, icon: Clock, color: "bg-amber-500" },
    { label: "이번 달 메일 발송", value: data.mailsSentThisMonth, icon: Mail, color: "bg-green-500" },
    { label: "만료 임박 계약", value: data.expiringContracts.length, icon: AlertTriangle, color: "bg-red-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">대시보드</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 만료 임박 계약 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText size={20} />
            만료 임박 계약 (D-30)
          </h2>
          {data.expiringContracts.length === 0 ? (
            <p className="text-gray-500 text-sm">만료 임박 계약이 없습니다</p>
          ) : (
            <div className="space-y-3">
              {data.expiringContracts.map((c) => {
                const daysLeft = Math.ceil(
                  (new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium">{c.user.name}</p>
                      <p className="text-sm text-gray-500">{c.title}</p>
                    </div>
                    <span className="text-red-600 font-bold text-sm">D-{daysLeft}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 연차 소진율 낮은 직원 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDays size={20} />
            연차 소진율 낮은 직원
          </h2>
          {data.lowUsage.length === 0 ? (
            <p className="text-gray-500 text-sm">모든 직원이 연차를 잘 사용하고 있습니다</p>
          ) : (
            <div className="space-y-3">
              {data.lowUsage.map((b) => (
                <div key={b.userId} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                  <div>
                    <p className="font-medium">{b.user?.name}</p>
                    <p className="text-sm text-gray-500">
                      {b.usedDays}/{b.totalDays}일 사용
                    </p>
                  </div>
                  <span className="text-amber-600 font-bold text-sm">
                    {Math.round((b.usedDays / b.totalDays) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
