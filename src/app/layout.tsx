import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bridge365 - HR 관리 시스템",
  description: "급여, 연차, 계약 통합 관리 플랫폼",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
