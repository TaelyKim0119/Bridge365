"use client";

import { useState, useEffect } from "react";
import { FileText, Plus, AlertTriangle } from "lucide-react";

interface Contract {
  id: number;
  title: string;
  annualSalary: number;
  startDate: string;
  endDate: string;
  memo: string;
  daysLeft: number;
  isExpiringSoon: boolean;
  user: { name: string; department: string };
}

interface Employee {
  id: number;
  name: string;
  department: string;
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editMemo, setEditMemo] = useState<{ id: number; memo: string } | null>(null);
  const [form, setForm] = useState({
    userId: 0,
    title: "",
    annualSalary: 0,
    startDate: "",
    endDate: "",
    memo: "",
  });

  const load = () => {
    fetch("/api/contracts").then((r) => r.json()).then((d) => setContracts(d.contracts || []));
    fetch("/api/employees").then((r) => r.json()).then((d) => setEmployees(d.employees || []));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/contracts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ userId: 0, title: "", annualSalary: 0, startDate: "", endDate: "", memo: "" });
      load();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">계약 관리</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
        >
          <Plus size={16} /> 계약 추가
        </button>
      </div>

      {/* 새 계약 폼 */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 max-w-2xl">
          <h2 className="text-lg font-semibold mb-4">새 계약 등록</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">직원</label>
                <select
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  required
                >
                  <option value={0}>선택</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">계약 제목</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">연봉</label>
                <input
                  type="number"
                  value={form.annualSalary}
                  onChange={(e) => setForm({ ...form, annualSalary: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">시작일</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">종료일</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">메모</label>
              <textarea
                value={form.memo}
                onChange={(e) => setForm({ ...form, memo: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                rows={3}
              />
            </div>
            <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              등록
            </button>
          </form>
        </div>
      )}

      {/* 계약 목록 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4">직원</th>
              <th className="text-left py-3 px-4">계약명</th>
              <th className="text-right py-3 px-4">연봉</th>
              <th className="text-left py-3 px-4">기간</th>
              <th className="text-center py-3 px-4">D-Day</th>
              <th className="text-left py-3 px-4">메모</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id} className={`border-t border-gray-100 ${c.isExpiringSoon ? "bg-red-50" : ""}`}>
                <td className="py-3 px-4">
                  <p className="font-medium">{c.user.name}</p>
                  <p className="text-xs text-gray-500">{c.user.department}</p>
                </td>
                <td className="py-3 px-4">{c.title}</td>
                <td className="py-3 px-4 text-right font-mono">
                  {c.annualSalary > 0 ? `${(c.annualSalary / 10000).toLocaleString()}만원` : "-"}
                </td>
                <td className="py-3 px-4 text-gray-500">
                  {new Date(c.startDate).toLocaleDateString("ko-KR")} ~{" "}
                  {new Date(c.endDate).toLocaleDateString("ko-KR")}
                </td>
                <td className="py-3 px-4 text-center">
                  {c.daysLeft <= 0 ? (
                    <span className="text-red-600 font-bold">만료</span>
                  ) : c.isExpiringSoon ? (
                    <span className="flex items-center justify-center gap-1 text-red-600 font-bold">
                      <AlertTriangle size={14} /> D-{c.daysLeft}
                    </span>
                  ) : (
                    <span className="text-gray-500">D-{c.daysLeft}</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  {editMemo?.id === c.id ? (
                    <div className="flex gap-1">
                      <input
                        value={editMemo.memo}
                        onChange={(e) => setEditMemo({ ...editMemo, memo: e.target.value })}
                        className="px-2 py-1 border rounded text-xs flex-1"
                      />
                      <button
                        onClick={() => setEditMemo(null)}
                        className="text-xs px-2 py-1 bg-blue-600 text-white rounded"
                      >
                        저장
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditMemo({ id: c.id, memo: c.memo })}
                      className="text-xs text-gray-500 hover:text-blue-600"
                    >
                      {c.memo || "메모 추가"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
