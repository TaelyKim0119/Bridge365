"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Banknote,
  CalendarDays,
  FileText,
  Users,
  BarChart3,
  LogOut,
} from "lucide-react";

const menu = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/salary", label: "급여 관리", icon: Banknote },
  { href: "/leave", label: "연차 관리", icon: CalendarDays },
  { href: "/contracts", label: "계약 관리", icon: FileText },
  { href: "/employees", label: "직원 관리", icon: Users },
  { href: "/insights", label: "Admin Insights", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    window.location.href = "/login";
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-600">Bridge365</h1>
        <p className="text-xs text-gray-500 mt-1">HR 관리 시스템</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menu.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 w-full"
        >
          <LogOut size={20} />
          로그아웃
        </button>
      </div>
    </aside>
  );
}
