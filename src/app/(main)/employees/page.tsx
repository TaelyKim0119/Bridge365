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
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.3,
        fill: true,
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
      },
    },
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">직원 관리 & 연봉 히스토리</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 직원 목록 */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">직원 목록</h2>
          <div className="space-y-2">
            {employees.map((emp) => (
              <button
                key={emp.id}
                onClick={() => setSelectedId(emp.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selectedId === emp.id
                    ? "bg-blue-50 border border-blue-200"
                    : "hover:bg-gray-50 border border-transparent"
                }`}
              >
                <p className="font-medium">{emp.name}</p>
                <p className="text-xs text-gray-500">
                  {emp.department} · {roleLabels[emp.role] || emp.role}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* 연봉 히스토리 */}
        <div className="lg:col-span-2">
          {selectedEmployee ? (
            <div className="space-y-6">
              {/* 직원 정보 */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold mb-4">{selectedEmployee.name} 상세 정보</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">이메일</p>
                    <p className="font-medium">{selectedEmployee.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">부서</p>
                    <p className="font-medium">{selectedEmployee.department}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">직급</p>
                    <p className="font-medium">{roleLabels[selectedEmployee.role]}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">입사일</p>
                    <p className="font-medium">
                      {new Date(selectedEmployee.joinDate).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                </div>
              </div>

              {/* 연봉 그래프 */}
              {selectedSalary.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold mb-4">연봉 변화 추이</h2>
                  <Line data={chartData} options={chartOptions} />
                  <div className="mt-4">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2">연도</th>
                          <th className="text-right py-2">연봉</th>
                          <th className="text-right py-2">변동</th>
                          <th className="text-left py-2 pl-4">비고</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedSalary.map((s, i) => {
                          const prev = i > 0 ? selectedSalary[i - 1].amount : s.amount;
                          const diff = s.amount - prev;
                          return (
                            <tr key={s.year} className="border-b border-gray-100">
                              <td className="py-2">{s.year}년</td>
                              <td className="py-2 text-right font-mono">
                                {(s.amount / 10000).toLocaleString()}만원
                              </td>
                              <td className={`py-2 text-right ${diff > 0 ? "text-green-600" : diff < 0 ? "text-red-600" : "text-gray-400"}`}>
                                {i === 0 ? "-" : `${diff > 0 ? "+" : ""}${(diff / 10000).toLocaleString()}만원`}
                              </td>
                              <td className="py-2 pl-4 text-gray-500">{s.note}</td>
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
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
              좌측에서 직원을 선택하면 연봉 히스토리를 확인할 수 있습니다
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
