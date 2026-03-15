"use client";

import { useState, useEffect } from "react";

interface InsightData {
  totalEmployees: number;
  pendingLeaves: number;
  mailsSentThisMonth: number;
  expiringContracts: Array<{
    id: number;
    title: string;
    endDate: string;
    user: { name: string; department: string };
  }>;
  lowUsage: Array<{
    userId: number;
    usedDays: number;
    totalDays: number;
    remainDays: number;
    user: { name: string; department: string };
  }>;
}

export default function InsightsPage() {
  const [data, setData] = useState<InsightData | null>(null);

  useEffect(() => {
    fetch("/api/insights").then((r) => r.json()).then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span>
        로딩 중...
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">Admin Insights</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-50 p-2 rounded-lg">
              <span className="material-symbols-outlined text-blue-600">group</span>
            </div>
            <span className="text-sm text-slate-500">전체 직원</span>
          </div>
          <p className="text-3xl font-bold">{data.totalEmployees}명</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-50 p-2 rounded-lg">
              <span className="material-symbols-outlined text-amber-600">pending_actions</span>
            </div>
            <span className="text-sm text-slate-500">대기 중 연차 요청</span>
          </div>
          <p className="text-3xl font-bold">{data.pendingLeaves}건</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-emerald-50 p-2 rounded-lg">
              <span className="material-symbols-outlined text-emerald-600">mail</span>
            </div>
            <span className="text-sm text-slate-500">이번 달 메일 발송</span>
          </div>
          <p className="text-3xl font-bold">{data.mailsSentThisMonth}건</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Contracts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-red-500">warning</span>
            계약 만료 임박 (D-30)
          </h2>
          {data.expiringContracts.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <span className="material-symbols-outlined text-5xl mb-3 opacity-30">verified</span>
              <p className="text-sm">만료 임박 계약이 없습니다</p>
              <p className="text-xs mt-1">모든 계약이 안전합니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.expiringContracts.map((c) => {
                const daysLeft = Math.ceil(
                  (new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div key={c.id} className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-xl">
                    <div>
                      <p className="font-semibold text-sm">{c.user.name}</p>
                      <p className="text-xs text-slate-500">{c.user.department} · {c.title}</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        만료일: {new Date(c.endDate).toLocaleDateString("ko-KR")}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-red-600">D-{daysLeft}</span>
                      <p className="text-[10px] text-red-400 mt-1">갱신 필요</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Low Leave Usage */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-500">event_busy</span>
            연차 소진율 낮은 직원 (30% 미만)
          </h2>
          {data.lowUsage.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <span className="material-symbols-outlined text-5xl mb-3 opacity-30">celebration</span>
              <p className="text-sm">모든 직원이 연차를 적극 활용 중입니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.lowUsage.map((b) => {
                const pct = b.totalDays > 0 ? Math.round((b.usedDays / b.totalDays) * 100) : 0;
                return (
                  <div key={b.userId} className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-sm">{b.user?.name}</p>
                        <p className="text-[10px] text-slate-500">{b.user?.department}</p>
                      </div>
                      <span className="text-lg font-bold text-amber-600">{pct}%</span>
                    </div>
                    <div className="w-full bg-amber-200 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {b.usedDays}일 사용 / {b.totalDays}일 중 · 잔여 {b.remainDays}일
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="mt-6 bg-gradient-to-r from-[#ec5b13]/10 to-orange-50 rounded-2xl border border-[#ec5b13]/20 p-6">
        <h2 className="font-bold text-sm mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#ec5b13]">lightbulb</span>
          권장 액션
        </h2>
        <ul className="space-y-2 text-sm">
          {data.expiringContracts.length > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-0.5 text-xs">●</span>
              <span>{data.expiringContracts.length}건의 계약이 30일 이내 만료됩니다. 갱신 절차를 시작하세요.</span>
            </li>
          )}
          {data.lowUsage.length > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5 text-xs">●</span>
              <span>{data.lowUsage.length}명의 직원이 연차 소진율이 낮습니다. 휴가 사용을 권장하세요.</span>
            </li>
          )}
          {data.pendingLeaves > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-[#ec5b13] mt-0.5 text-xs">●</span>
              <span>{data.pendingLeaves}건의 연차 요청이 승인 대기 중입니다.</span>
            </li>
          )}
          {data.expiringContracts.length === 0 && data.lowUsage.length === 0 && data.pendingLeaves === 0 && (
            <li className="text-emerald-600 font-medium">모든 항목이 정상입니다! 현재 긴급한 이슈가 없습니다.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
