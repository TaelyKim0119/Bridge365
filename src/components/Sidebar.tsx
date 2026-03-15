"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/leave", label: "Leave Requests", icon: "description" },
  { href: "/salary", label: "Payroll", icon: "payments" },
  { href: "/employees", label: "Employees", icon: "group" },
  { href: "/contracts", label: "Contracts", icon: "assignment" },
  { href: "/insights", label: "Admin Insights", icon: "insights" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    window.location.href = "/login";
  };

  return (
    <aside className="w-64 bg-slate-900 flex flex-col shrink-0 border-r border-slate-800 min-h-screen">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#ec5b13] rounded-xl flex items-center justify-center text-white">
          <span className="material-symbols-outlined text-2xl">link</span>
        </div>
        <div>
          <h1 className="text-white text-lg font-bold leading-none">Bridge365</h1>
          <p className="text-slate-400 text-xs mt-1">HR Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menu.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-[#ec5b13] text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4 pb-2 px-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Settings</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors w-full"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          Logout
        </button>
      </nav>

      <div className="p-4 bg-slate-800/50 m-4 rounded-xl space-y-3">
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Quick Insights</p>
        <div className="flex justify-between items-center">
          <span className="text-slate-300 text-xs">On Leave Today</span>
          <span className="bg-[#ec5b13]/20 text-[#ec5b13] text-xs font-bold px-2 py-0.5 rounded-full">--</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-300 text-xs">Pending Requests</span>
          <span className="bg-yellow-500/20 text-yellow-500 text-xs font-bold px-2 py-0.5 rounded-full">--</span>
        </div>
      </div>
    </aside>
  );
}
