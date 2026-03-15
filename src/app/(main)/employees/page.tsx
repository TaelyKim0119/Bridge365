"use client";

import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
  joinDate: string;
}

interface SalaryEntry {
  userId: number;
  year: number;
  amount: number;
  note: string;
}

const roleLabels: Record<string, string> = { ADMIN: "관리자", MANAGER: "차장", STAFF: "직원" };

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [salaryData, setSalaryData] = useState<SalaryEntry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/employees")
      .then((r) => r.json())
      .then((d) => {
        setEmployees(d.employees || []);
        setSalaryData(d.salaryData || []);
      });
  }, []);

  const selectedEmployee = employees.find((e) => e.id === selectedId);
  const selectedSalary = salaryData.filter((s) => s.userId === selectedId);

  const chartData = {
    labels: selectedSalary.map((s) => `${s.year}년`),
    datasets: [
      {
        label: `${selectedEmployee?.name || ""} 연봉 추이`,
        data: selectedSalary.map((s) => s.amount / 10000),
        borderColor: "#ec5b13",
        backgroundColor: "rgba(236, 91, 19, 0.1)",
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#ec5b13",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        ticks: {
          callback: (value: string | number) => `${Number(value).toLocaleString()}만원`,
        },
        grid: { color: "#f1f5f9" },
      },
      x: {
        grid: { color: "#f1f5f9" },
      },
    },
  };

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">Employees</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee List */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ec5b13]">group</span>
            직원 목록
          </h2>
          <div className="space-y-2">
            {employees.map((emp) => (
              <button
                key={emp.id}
                onClick={() => setSelectedId(emp.id)}
                className={`w-full text-left p-3 rounded-xl transition-colors flex items-center gap-3 ${
                  selectedId === emp.id
                    ? "bg-[#ec5b13]/10 border border-[#ec5b13]/30"
                    : "hover:bg-slate-50 border border-transparent"
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-sm">{emp.name}</p>
                  <p className="text-[10px] text-slate-500">
                    {emp.department} · {roleLabels[emp.role] || emp.role}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Employee Detail & Salary */}
        <div className="lg:col-span-2">
          {selectedEmployee ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="font-bold text-sm mb-4">{selectedEmployee.name} 상세 정보</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">이메일</p>
                    <p className="font-medium">{selectedEmployee.email}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">부서</p>
                    <p className="font-medium">{selectedEmployee.department}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">직급</p>
                    <p className="font-medium">{roleLabels[selectedEmployee.role]}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">입사일</p>
                    <p className="font-medium">
                      {new Date(selectedEmployee.joinDate).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                </div>
              </div>

              {selectedSalary.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h2 className="font-bold text-sm mb-4">연봉 변화 추이</h2>
                  <Line data={chartData} options={chartOptions} />
                  <div className="mt-4">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                          <th className="text-left py-2 px-4">연도</th>
                          <th className="text-right py-2 px-4">연봉</th>
                          <th className="text-right py-2 px-4">변동</th>
                          <th className="text-left py-2 px-4">비고</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedSalary.map((s, i) => {
                          const prev = i > 0 ? selectedSalary[i - 1].amount : s.amount;
                          const diff = s.amount - prev;
                          return (
                            <tr key={s.year} className="hover:bg-slate-50">
                              <td className="py-2 px-4">{s.year}년</td>
                              <td className="py-2 px-4 text-right font-mono">
                                {(s.amount / 10000).toLocaleString()}만원
                              </td>
                              <td className={`py-2 px-4 text-right ${diff > 0 ? "text-emerald-600" : diff < 0 ? "text-red-600" : "text-slate-400"}`}>
                                {i === 0 ? "-" : `${diff > 0 ? "+" : ""}${(diff / 10000).toLocaleString()}만원`}
                              </td>
                              <td className="py-2 px-4 text-slate-500">{s.note}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center text-slate-400">
              <span className="material-symbols-outlined text-5xl mb-3 opacity-30">person_search</span>
              <p>좌측에서 직원을 선택하면 연봉 히스토리를 확인할 수 있습니다</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
