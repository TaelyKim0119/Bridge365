"use client";

import { useEffect, useState } from "react";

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
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span>
        로딩 중...
      </div>
    );
  }

  const cards = [
    { label: "전체 직원", value: data.totalEmployees, icon: "group", bg: "bg-blue-50", iconColor: "text-blue-600" },
    { label: "대기 중 연차", value: data.pendingLeaves, icon: "pending_actions", bg: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "이번 달 메일 발송", value: data.mailsSentThisMonth, icon: "mail", bg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { label: "만료 임박 계약", value: data.expiringContracts.length, icon: "warning", bg: "bg-red-50", iconColor: "text-red-600" },
  ];

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{card.label}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`${card.bg} p-3 rounded-lg`}>
                <span className={`material-symbols-outlined text-2xl ${card.iconColor}`}>{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Payroll Automation Banner */}
      <div className="bg-gradient-to-r from-[#ec5b13] to-orange-700 rounded-2xl p-8 text-white shadow-lg mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">Payroll Automation</h3>
            <p className="text-orange-100 text-sm leading-relaxed">
              급여 명세서를 자동으로 생성하고 전체 직원에게 이메일로 발송합니다.
            </p>
          </div>
          <a
            href="/salary"
            className="bg-white text-[#ec5b13] px-8 py-3 rounded-xl font-bold shadow-xl hover:bg-orange-50 transition-all flex items-center gap-2 shrink-0"
          >
            <span className="material-symbols-outlined text-sm">send</span>
            급여 관리로 이동
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 만료 임박 계약 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500">warning</span>
              만료 임박 계약 (D-30)
            </h2>
            <a href="/contracts" className="text-xs text-[#ec5b13] font-bold">View All</a>
          </div>
          {data.expiringContracts.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">만료 임박 계약이 없습니다</p>
          ) : (
            <div className="space-y-3">
              {data.expiringContracts.map((c) => {
                const daysLeft = Math.ceil(
                  (new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-xl">
                    <div>
                      <p className="font-semibold text-sm">{c.user.name}</p>
                      <p className="text-xs text-slate-500">{c.title}</p>
                    </div>
                    <span className="text-red-600 font-bold text-sm">D-{daysLeft}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 연차 소진율 낮은 직원 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500">event_busy</span>
              연차 소진율 낮은 직원
            </h2>
            <a href="/leave" className="text-xs text-[#ec5b13] font-bold">View All</a>
          </div>
          {data.lowUsage.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">모든 직원이 연차를 잘 사용하고 있습니다</p>
          ) : (
            <div className="space-y-3">
              {data.lowUsage.map((b) => (
                <div key={b.userId} className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-xl">
                  <div>
                    <p className="font-semibold text-sm">{b.user?.name}</p>
                    <p className="text-xs text-slate-500">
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
