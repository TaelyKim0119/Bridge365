"use client";

import { useState, useEffect } from "react";
import { CalendarDays, Plus, Check, X } from "lucide-react";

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
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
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
      <h1 className="text-2xl font-bold mb-6">연차 관리</h1>

      <div className="flex gap-2 mb-6">
        {[
          { key: "request", label: "연차 요청" },
          { key: "status", label: "연차 현황판" },
          { key: "new", label: "연차 신청" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              tab === t.key ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700"
            }`}
          >
            {t.key === "new" && <Plus size={16} className="inline mr-1" />}
            {t.label}
          </button>
        ))}
      </div>

      {message && (
        <div className="p-4 bg-blue-50 text-blue-700 rounded-lg mb-4 text-sm">{message}</div>
      )}

      {/* 연차 요청 목록 */}
      {tab === "request" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">연차 요청 목록</h2>
          {requests.length === 0 ? (
            <p className="text-gray-500 text-sm">연차 요청이 없습니다</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4">신청자</th>
                  <th className="text-left py-3 px-4">부서</th>
                  <th className="text-center py-3 px-4">유형</th>
                  <th className="text-left py-3 px-4">기간</th>
                  <th className="text-center py-3 px-4">일수</th>
                  <th className="text-left py-3 px-4">사유</th>
                  <th className="text-center py-3 px-4">상태</th>
                  <th className="text-center py-3 px-4">처리</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium">{req.user.name}</td>
                    <td className="py-3 px-4 text-gray-500">{req.user.department}</td>
                    <td className="py-3 px-4 text-center">{typeLabels[req.type] || req.type}</td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(req.startDate).toLocaleDateString("ko-KR")} ~{" "}
                      {new Date(req.endDate).toLocaleDateString("ko-KR")}
                    </td>
                    <td className="py-3 px-4 text-center">{req.days}</td>
                    <td className="py-3 px-4 text-gray-500">{req.reason || "-"}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[req.status]}`}>
                        {statusLabels[req.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {req.status === "PENDING" && (
                        <div className="flex gap-1 justify-center">
                          <button
                            onClick={() => handleApprove(req.id, "APPROVED")}
                            className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                            title="승인"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={() => handleApprove(req.id, "REJECTED")}
                            className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                            title="반려"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}
                      {req.status !== "PENDING" && (
                        <span className="text-xs text-gray-400">{req.approvedBy}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 연차 현황판 */}
      {tab === "status" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDays size={20} /> 전체 연차 현황
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {balances.map((b) => (
              <div key={b.userId} className="border border-gray-200 rounded-lg p-4">
                <p className="font-medium">{b.user?.name || `직원 #${b.userId}`}</p>
                <p className="text-xs text-gray-500 mb-3">{b.user?.department}</p>
                <div className="flex justify-between text-sm mb-2">
                  <span>사용 {b.usedDays}일</span>
                  <span className="font-bold text-blue-600">잔여 {b.remainDays}일</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${(b.usedDays / b.totalDays) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1 text-right">총 {b.totalDays}일</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 연차 신청 폼 */}
      {tab === "new" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-lg">
          <h2 className="text-lg font-semibold mb-4">연차 신청</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">유형</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ANNUAL">연차</option>
                <option value="HALF">반차</option>
                <option value="SICK">병가</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">시작일</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">종료일</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">일수</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.days}
                onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">사유</label>
              <textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="사유를 입력하세요 (선택)"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              신청하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
