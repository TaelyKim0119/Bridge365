"use client";

import { useState, useEffect } from "react";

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
        <h1 className="text-xl font-bold text-slate-800">Contracts</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[#ec5b13] text-white rounded-xl text-sm font-bold hover:bg-[#d4510f] transition-colors"
        >
          <span className="material-symbols-outlined text-sm">add</span> 계약 추가
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6 max-w-2xl">
          <h2 className="font-bold text-sm mb-4">새 계약 등록</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">직원</label>
                <select
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                  required
                >
                  <option value={0}>선택</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">계약 제목</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">연봉</label>
                <input
                  type="number"
                  value={form.annualSalary}
                  onChange={(e) => setForm({ ...form, annualSalary: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">시작일</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">종료일</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">메모</label>
              <textarea
                value={form.memo}
                onChange={(e) => setForm({ ...form, memo: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#ec5b13]"
                rows={3}
              />
            </div>
            <button type="submit" className="px-6 py-3 bg-[#ec5b13] text-white rounded-xl font-bold hover:bg-[#d4510f] transition-colors">
              등록
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="py-3 px-6">직원</th>
                <th className="py-3 px-6">계약명</th>
                <th className="py-3 px-6 text-right">연봉</th>
                <th className="py-3 px-6">기간</th>
                <th className="py-3 px-6 text-center">D-Day</th>
                <th className="py-3 px-6">메모</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contracts.map((c) => (
                <tr key={c.id} className={`hover:bg-slate-50 transition-colors ${c.isExpiringSoon ? "bg-red-50/50" : ""}`}>
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                        {c.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-xs">{c.user.name}</p>
                        <p className="text-[10px] text-slate-400">{c.user.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-6">{c.title}</td>
                  <td className="py-3 px-6 text-right font-mono">
                    {c.annualSalary > 0 ? `${(c.annualSalary / 10000).toLocaleString()}만원` : "-"}
                  </td>
                  <td className="py-3 px-6 text-slate-500 text-xs">
                    {new Date(c.startDate).toLocaleDateString("ko-KR")} ~ {new Date(c.endDate).toLocaleDateString("ko-KR")}
                  </td>
                  <td className="py-3 px-6 text-center">
                    {c.daysLeft <= 0 ? (
                      <span className="text-red-600 font-bold text-xs">만료</span>
                    ) : c.isExpiringSoon ? (
                      <span className="flex items-center justify-center gap-1 text-red-600 font-bold text-xs">
                        <span className="material-symbols-outlined text-sm">warning</span> D-{c.daysLeft}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-xs">D-{c.daysLeft}</span>
                    )}
                  </td>
                  <td className="py-3 px-6">
                    {editMemo?.id === c.id ? (
                      <div className="flex gap-1">
                        <input
                          value={editMemo.memo}
                          onChange={(e) => setEditMemo({ ...editMemo, memo: e.target.value })}
                          className="px-2 py-1 border border-slate-200 rounded-lg text-xs flex-1"
                        />
                        <button
                          onClick={() => setEditMemo(null)}
                          className="text-xs px-2 py-1 bg-[#ec5b13] text-white rounded-lg"
                        >
                          저장
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditMemo({ id: c.id, memo: c.memo })}
                        className="text-xs text-slate-400 hover:text-[#ec5b13] transition-colors"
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
    </div>
  );
}
