"use client";

import { useState, useEffect } from "react";

interface LeaveRequest {
  id: number;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  approvedBy: string | null;
  createdAt: string;
  user: { name: string; department: string };
}

interface LeaveBalance {
  userId: number;
  totalDays: number;
  usedDays: number;
  remainDays: number;
  user?: { name: string; department: string };
}

const typeLabels: Record<string, string> = { ANNUAL: "연차", HALF: "반차", SICK: "병가" };
const statusLabels: Record<string, string> = { PENDING: "대기", APPROVED: "승인", REJECTED: "반려" };
const statusColors: Record<string, string> = {
  PENDING: "bg-amber-500/20 text-amber-600",
  APPROVED: "bg-emerald-500/20 text-emerald-600",
  REJECTED: "bg-slate-200 text-slate-600",
};

export default function LeavePage() {
  const [tab, setTab] = useState<"request" | "status" | "new">("request");
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [form, setForm] = useState({ type: "ANNUAL", startDate: "", endDate: "", days: 1, reason: "" });
  const [message, setMessage] = useState("");

  const loadRequests = () => {
    fetch("/api/leave/request").then((r) => r.json()).then((d) => setRequests(d.requests || []));
  };

  const loadStatus = () => {
    fetch("/api/leave/status").then((r) => r.json()).then((d) => setBalances(d.statusList || []));
  };

  useEffect(() => {
    loadRequests();
    loadStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/leave/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMessage("연차 신청이 완료되었습니다!");
      setTab("request");
      loadRequests();
    } else {
      const data = await res.json();
      setMessage(data.error || "신청 실패");
    }
  };

  const handleApprove = async (requestId: number, action: string) => {
    await fetch("/api/leave/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, action }),
    });
    loadRequests();
    loadStatus();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Leave Management</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: "request", label: "All Requests", icon: "list_alt" },
          { key: "status", label: "Leave Status", icon: "bar_chart" },
          { key: "new", label: "New Request", icon: "add" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
              tab === t.key
                ? "bg-[#ec5b13] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className="material-symbols-outlined text-sm">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {message && (
        <div className="p-4 bg-[#ec5b13]/10 text-[#ec5b13] rounded-xl mb-4 text-sm font-medium">{message}</div>
      )}

      {/* Leave Requests Table */}
      {tab === "request" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-sm">연차 요청 목록</h2>
          </div>
          {requests.length === 0 ? (
            <p className="text-slate-400 text-sm p-6 text-center">연차 요청이 없습니다</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                  <tr>
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-6 py-3">Leave Type</th>
                    <th className="px-6 py-3">Start Date</th>
                    <th className="px-6 py-3">End Date</th>
                    <th className="px-6 py-3">Days</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                            {req.user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-xs">{req.user.name}</p>
                            <p className="text-[10px] text-slate-400">{req.user.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                          req.type === "ANNUAL" ? "text-[#ec5b13]" : req.type === "SICK" ? "text-red-500" : "text-blue-500"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            req.type === "ANNUAL" ? "bg-[#ec5b13]" : req.type === "SICK" ? "bg-red-500" : "bg-blue-500"
                          }`}></span>
                          {typeLabels[req.type] || req.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-xs">{new Date(req.startDate).toLocaleDateString("ko-KR")}</td>
                      <td className="px-6 py-4 text-slate-600 text-xs">{new Date(req.endDate).toLocaleDateString("ko-KR")}</td>
                      <td className="px-6 py-4 text-slate-600 text-xs font-bold">{req.days}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusColors[req.status]}`}>
                          {statusLabels[req.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {req.status === "PENDING" ? (
                          <div className="flex gap-1 justify-end">
                            <button
                              onClick={() => handleApprove(req.id, "APPROVED")}
                              className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors"
                              title="승인"
                            >
                              <span className="material-symbols-outlined text-sm">check</span>
                            </button>
                            <button
                              onClick={() => handleApprove(req.id, "REJECTED")}
                              className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                              title="반려"
                            >
                              <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">{req.approvedBy}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Leave Status Dashboard */}
      {tab === "status" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ec5b13]">bar_chart</span>
            전체 연차 현황
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {balances.map((b) => (
              <div key={b.userId} className="border border-slate-200 rounded-xl p-4">
                <p className="font-semibold text-sm">{b.user?.name || `직원 #${b.userId}`}</p>
                <p className="text-[10px] text-slate-500 mb-3">{b.user?.department}</p>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">사용 {b.usedDays}일</span>
                  <span className="font-bold text-[#ec5b13]">잔여 {b.remainDays}일</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-[#ec5b13] h-2 rounded-full transition-all"
                    style={{ width: `${(b.usedDays / b.totalDays) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 text-right">총 {b.totalDays}일</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Leave Request Form */}
      {tab === "new" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-lg">
          <h2 className="font-bold text-sm mb-4">연차 신청</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">유형</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13] focus:border-[#ec5b13]"
              >
                <option value="ANNUAL">연차</option>
                <option value="HALF">반차</option>
                <option value="SICK">병가</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">시작일</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13] focus:border-[#ec5b13]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">종료일</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13] focus:border-[#ec5b13]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">일수</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.days}
                onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13] focus:border-[#ec5b13]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">사유</label>
              <textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13] focus:border-[#ec5b13]"
                rows={3}
                placeholder="사유를 입력하세요 (선택)"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#ec5b13] text-white rounded-xl font-bold hover:bg-[#d4510f] transition-colors"
            >
              신청하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
