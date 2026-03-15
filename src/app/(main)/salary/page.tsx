"use client";

import { useState, useEffect } from "react";
import { Upload, Send, History } from "lucide-react";

interface SalaryResult {
  name: string;
  email: string;
  netSalary: number;
  status: string;
}

interface LogEntry {
  id: number;
  subject: string;
  status: string;
  sentAt: string;
  user: { name: string; email: string };
}

export default function SalaryPage() {
  const [tab, setTab] = useState<"upload" | "logs">("upload");
  const [results, setResults] = useState<SalaryResult[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (tab === "logs") {
      fetch("/api/salary/logs")
        .then((r) => r.json())
        .then((d) => setLogs(d.logs || []))
        .catch(() => {});
    }
  }, [tab]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/salary/upload", { method: "POST", body: formData });
    const data = await res.json();

    if (res.ok) {
      setResults(data.results);
      setMessage(`${data.count}명의 급여 데이터가 처리되었습니다.`);
    } else {
      setMessage(data.error || "업로드 실패");
    }
    setUploading(false);
  };

  const handleSendAll = async () => {
    if (results.length === 0) return;
    setSending(true);
    const now = new Date();

    const res = await fetch("/api/salary/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userIds: results.filter((r) => r.status === "OK").map(() => 0), // placeholder
        year: now.getFullYear(),
        month: now.getMonth() + 1,
      }),
    });

    if (res.ok) {
      setMessage("급여 메일이 발송되었습니다!");
      setTab("logs");
    }
    setSending(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">급여 관리</h1>

      {/* 탭 */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("upload")}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
            tab === "upload" ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700"
          }`}
        >
          <Upload size={16} /> 급여 업로드
        </button>
        <button
          onClick={() => setTab("logs")}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
            tab === "logs" ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700"
          }`}
        >
          <History size={16} /> 발송 로그
        </button>
      </div>

      {tab === "upload" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {/* 업로드 영역 */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center mb-6">
            <Upload size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 mb-2">급여 엑셀 파일을 업로드하세요</p>
            <p className="text-xs text-gray-400 mb-4">
              필수 열: 이름, 이메일, 기본급, 상여, 공제
            </p>
            <label className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
              {uploading ? "업로드 중..." : "파일 선택"}
              <input type="file" accept=".xlsx,.xls" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          {message && (
            <div className="p-4 bg-blue-50 text-blue-700 rounded-lg mb-4 text-sm">{message}</div>
          )}

          {/* 결과 테이블 */}
          {results.length > 0 && (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4">이름</th>
                    <th className="text-left py-3 px-4">이메일</th>
                    <th className="text-right py-3 px-4">실수령액</th>
                    <th className="text-center py-3 px-4">상태</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-3 px-4">{r.name}</td>
                      <td className="py-3 px-4 text-gray-500">{r.email}</td>
                      <td className="py-3 px-4 text-right font-mono">
                        {r.netSalary.toLocaleString()}원
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            r.status === "OK"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {r.status === "OK" ? "확인됨" : "미등록"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleSendAll}
                  disabled={sending}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  <Send size={16} />
                  {sending ? "발송 중..." : "전체 메일 발송"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "logs" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">메일 발송 로그</h2>
          {logs.length === 0 ? (
            <p className="text-gray-500 text-sm">발송 로그가 없습니다</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4">수신자</th>
                  <th className="text-left py-3 px-4">이메일</th>
                  <th className="text-left py-3 px-4">제목</th>
                  <th className="text-center py-3 px-4">상태</th>
                  <th className="text-left py-3 px-4">발송일시</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">{log.user.name}</td>
                    <td className="py-3 px-4 text-gray-500">{log.user.email}</td>
                    <td className="py-3 px-4">{log.subject}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          log.status === "SENT"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {log.status === "SENT" ? "발송됨" : "실패"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(log.sentAt).toLocaleString("ko-KR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
