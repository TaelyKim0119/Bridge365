"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Users, Mail, Clock, CalendarDays, TrendingUp } from "lucide-react";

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
    return <div className="flex items-center justify-center h-64 text-gray-500">로딩 중...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Insights</h1>

      {/* 요약 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 p-2 rounded-lg"><Users size={20} className="text-blue-600" /></div>
            <span className="text-sm text-gray-500">전체 직원</span>
          </div>
          <p className="text-3xl font-bold">{data.totalEmployees}명</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-100 p-2 rounded-lg"><Clock size={20} className="text-amber-600" /></div>
            <span className="text-sm text-gray-500">대기 중 연차 요청</span>
          </div>
          <p className="text-3xl font-bold">{data.pendingLeaves}건</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 p-2 rounded-lg"><Mail size={20} className="text-green-600" /></div>
            <span className="text-sm text-gray-500">이번 달 메일 발송</span>
          </div>
          <p className="text-3xl font-bold">{data.mailsSentThisMonth}건</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 이슈 예측: 만료 임박 계약 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-red-500" />
            계약 만료 임박 (D-30)
          </h2>
          {data.expiringContracts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <TrendingUp size={48} className="mx-auto mb-3 opacity-50" />
              <p>만료 임박 계약이 없습니다</p>
              <p className="text-xs mt-1">모든 계약이 안전합니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.expiringContracts.map((c) => {
                const daysLeft = Math.ceil(
                  (new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div key={c.id} className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-lg">
                    <div>
                      <p className="font-medium">{c.user.name}</p>
                      <p className="text-sm text-gray-500">{c.user.department} · {c.title}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        만료일: {new Date(c.endDate).toLocaleDateString("ko-KR")}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-red-600">D-{daysLeft}</span>
                      <p className="text-xs text-red-400 mt-1">갱신 필요</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 이슈 예측: 연차 미사용 직원 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDays size={20} className="text-amber-500" />
            연차 소진율 낮은 직원 (30% 미만)
          </h2>
          {data.lowUsage.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CalendarDays size={48} className="mx-auto mb-3 opacity-50" />
              <p>모든 직원이 연차를 적극 활용 중입니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.lowUsage.map((b) => {
                const pct = b.totalDays > 0 ? Math.round((b.usedDays / b.totalDays) * 100) : 0;
                return (
                  <div key={b.userId} className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium">{b.user?.name}</p>
                        <p className="text-xs text-gray-500">{b.user?.department}</p>
                      </div>
                      <span className="text-lg font-bold text-amber-600">{pct}%</span>
                    </div>
                    <div className="w-full bg-amber-200 rounded-full h-2">
                      <div
                        className="bg-amber-500 h-2 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {b.usedDays}일 사용 / {b.totalDays}일 중 · 잔여 {b.remainDays}일
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 권장 액션 */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
        <h2 className="text-lg font-semibold mb-3">권장 액션</h2>
        <ul className="space-y-2 text-sm">
          {data.expiringContracts.length > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-red-500 mt-0.5">●</span>
              <span>{data.expiringContracts.length}건의 계약이 30일 이내 만료됩니다. 갱신 절차를 시작하세요.</span>
            </li>
          )}
          {data.lowUsage.length > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">●</span>
              <span>{data.lowUsage.length}명의 직원이 연차 소진율이 낮습니다. 휴가 사용을 권장하세요.</span>
            </li>
          )}
          {data.pendingLeaves > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">●</span>
              <span>{data.pendingLeaves}건의 연차 요청이 승인 대기 중입니다.</span>
            </li>
          )}
          {data.expiringContracts.length === 0 && data.lowUsage.length === 0 && data.pendingLeaves === 0 && (
            <li className="text-green-600 font-medium">모든 항목이 정상입니다! 현재 긴급한 이슈가 없습니다.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
