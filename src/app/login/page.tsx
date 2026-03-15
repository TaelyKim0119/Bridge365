"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push("/dashboard");
    } else {
      setError(data.error || "로그인 실패");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen flex">
      {/* Login Form Section */}
      <section className="w-full max-w-[540px] flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12">
        <div className="mb-12">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#ec5b13] rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-2xl">link</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">
              Bridge<span className="text-[#ec5b13]">365</span>
            </span>
          </div>
        </div>

        <div className="max-w-md w-full">
          <header className="mb-10">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome back</h1>
            <p className="text-slate-500">HR 관리 시스템에 로그인하세요.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="email">Work Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#ec5b13] focus:ring-[#ec5b13] focus:ring-1 outline-none transition-colors"
                placeholder="admin@bridge365.com"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-700" htmlFor="password">Password</label>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#ec5b13] focus:ring-[#ec5b13] focus:ring-1 outline-none transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ec5b13] hover:bg-[#d4510f] text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-orange-100 transition-all duration-200 transform active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "로그인 중..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-8 p-4 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
            <p className="font-semibold mb-1">테스트 계정</p>
            <p>admin@bridge365.com / admin123</p>
          </div>
        </div>

        <div className="mt-auto pt-10 flex gap-6 text-xs text-slate-400">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Support</span>
        </div>
      </section>

      {/* Hero Image Section */}
      <section className="hidden lg:block flex-1 relative overflow-hidden bg-slate-50">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-orange-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-amber-100 rounded-full blur-3xl opacity-50"></div>
        </div>
        <div className="relative z-10 h-full flex flex-col items-center justify-center p-12 text-center">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-8 mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#ec5b13] rounded-xl flex items-center justify-center text-white">
                <span className="material-symbols-outlined">link</span>
              </div>
              <span className="text-lg font-bold text-slate-800">Bridge365</span>
            </div>
            <div className="space-y-4 text-left">
              <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                <span className="material-symbols-outlined text-[#ec5b13]">calendar_month</span>
                <span className="text-sm font-medium text-slate-700">Attendance & Leave Management</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <span className="material-symbols-outlined text-blue-500">payments</span>
                <span className="text-sm font-medium text-slate-700">Automated Payroll Processing</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                <span className="material-symbols-outlined text-emerald-500">group</span>
                <span className="text-sm font-medium text-slate-700">Employee & Contract Management</span>
              </div>
            </div>
          </div>
          <div className="max-w-md">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Streamline Your HR Operations</h2>
            <p className="text-slate-600 leading-relaxed">
              The all-in-one platform for managing employee leave, automated payroll processing, and contract management.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
