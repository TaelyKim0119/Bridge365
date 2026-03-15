"use client";

import { useState, useEffect } from "react";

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
        userIds: results.filter((r) => r.status === "OK").map(() => 0),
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
      <h1 className="text-xl font-bold text-slate-800 mb-6">Payroll</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("upload")}
          className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
            tab === "upload" ? "bg-[#ec5b13] text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          <span className="material-symbols-outlined text-sm">upload_file</span> 급여 업로드
        </button>
        <button
          onClick={() => setTab("logs")}
          className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
            tab === "logs" ? "bg-[#ec5b13] text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          <span className="material-symbols-outlined text-sm">history</span> 발송 로그
        </button>
      </div>

      {tab === "upload" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center mb-6">
            <span className="material-symbols-outlined text-5xl text-slate-300 mb-4">upload_file</span>
            <p className="text-slate-500 mb-2">급여 엑셀 파일을 업로드하세요</p>
            <p className="text-xs text-slate-400 mb-4">필수 열: 이름, 이메일, 기본급, 상여, 공제</p>
            <label className="inline-block px-6 py-3 bg-[#ec5b13] text-white rounded-xl cursor-pointer hover:bg-[#d4510f] transition-colors font-bold">
              {uploading ? "업로드 중..." : "파일 선택"}
              <input type="file" accept=".xlsx,.xls" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          {message && (
            <div className="p-4 bg-[#ec5b13]/10 text-[#ec5b13] rounded-xl mb-4 text-sm font-medium">{message}</div>
          )}

          {results.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                    <tr>
                      <th className="py-3 px-6">이름</th>
                      <th className="py-3 px-6">이메일</th>
                      <th className="py-3 px-6 text-right">실수령액</th>
                      <th className="py-3 px-6 text-center">상태</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="py-3 px-6 font-medium">{r.name}</td>
                        <td className="py-3 px-6 text-slate-500">{r.email}</td>
                        <td className="py-3 px-6 text-right font-mono">{r.netSalary.toLocaleString()}원</td>
                        <td className="py-3 px-6 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            r.status === "OK" ? "bg-emerald-500/20 text-emerald-600" : "bg-red-500/20 text-red-600"
                          }`}>
                            {r.status === "OK" ? "확인됨" : "미등록"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleSendAll}
                  disabled={sending}
                  className="flex items-center gap-2 px-6 py-3 bg-[#ec5b13] text-white rounded-xl font-bold hover:bg-[#d4510f] disabled:opacity-50 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  {sending ? "발송 중..." : "전체 메일 발송"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "logs" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-sm">메일 발송 로그</h2>
          </div>
          {logs.length === 0 ? (
            <p className="text-slate-400 text-sm p-6 text-center">발송 로그가 없습니다</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                  <tr>
                    <th className="py-3 px-6">수신자</th>
                    <th className="py-3 px-6">이메일</th>
                    <th className="py-3 px-6">제목</th>
                    <th className="py-3 px-6 text-center">상태</th>
                    <th className="py-3 px-6">발송일시</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-3 px-6 font-medium">{log.user.name}</td>
                      <td className="py-3 px-6 text-slate-500">{log.user.email}</td>
                      <td className="py-3 px-6">{log.subject}</td>
                      <td className="py-3 px-6 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          log.status === "SENT" ? "bg-emerald-500/20 text-emerald-600" : "bg-red-500/20 text-red-600"
                        }`}>
                          {log.status === "SENT" ? "발송됨" : "실패"}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-slate-500">{new Date(log.sentAt).toLocaleString("ko-KR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
