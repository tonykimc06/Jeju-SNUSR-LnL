"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui";
import { useApp } from "@/lib/store";

const nav = [
  ["/admin/dashboard", "대시보드"],
  ["/admin/students", "학생 관리"],
  ["/admin/reward", "지급"],
  ["/admin/reward/bulk", "단체 지급"],
  ["/admin/store", "장터 결제"],
  ["/admin/items", "상품"],
  ["/admin/transactions", "거래"],
  ["/admin/stats", "통계"],
];

export function AdminGuard({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) {
  const { currentAdmin, canManage, hydrated } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (!currentAdmin) router.replace("/admin");
    if (currentAdmin && requireAdmin && !canManage) router.replace("/admin/store");
  }, [currentAdmin, canManage, hydrated, requireAdmin, router]);

  if (!hydrated || !currentAdmin) return <div className="p-8 text-center font-bold">로그인 확인 중...</div>;
  if (requireAdmin && !canManage) return <div className="p-8 text-center font-bold">권한이 없습니다.</div>;
  return <>{children}</>;
}

export function AdminNav() {
  const pathname = usePathname();
  const { currentAdmin, logout } = useApp();
  return (
    <div className="mb-5 rounded-lg border border-orange-100 bg-white p-3 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <strong>{currentAdmin?.name} · {currentAdmin?.role === "admin" ? "관리자" : "상점 운영진"}</strong>
        <Button variant="secondary" onClick={logout}>로그아웃</Button>
      </div>
      <nav className="flex gap-2 overflow-x-auto pb-1">
        {nav.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-bold ${
              pathname === href ? "bg-orange-500 text-white" : "bg-orange-50 text-orange-900"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function AdminPage({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) {
  return (
    <AdminGuard requireAdmin={requireAdmin}>
      <AdminNav />
      {children}
    </AdminGuard>
  );
}
