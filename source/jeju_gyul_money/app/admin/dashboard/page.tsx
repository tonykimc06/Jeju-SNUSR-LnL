"use client";

import { AdminPage } from "@/components/admin";
import { Card, LinkButton, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function DashboardPage() {
  const { students, transactions } = useApp();
  const today = new Date().toDateString();
  const todayTx = transactions.filter((tx) => new Date(tx.createdAt).toDateString() === today && !tx.isCancelled);
  const rewarded = todayTx.filter((tx) => tx.type === "reward").reduce((sum, tx) => sum + tx.amount, 0);
  const spent = todayTx.filter((tx) => tx.type === "purchase").reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  return (
    <Shell title="관리자 대시보드 🍊">
      <AdminPage requireAdmin>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card><p className="font-bold text-stone-500">오늘 지급한 귤머니</p><p className="mt-2 text-3xl font-black text-orange-600"><Money value={rewarded} /></p></Card>
          <Card><p className="font-bold text-stone-500">오늘 사용된 귤머니</p><p className="mt-2 text-3xl font-black"><Money value={spent} /></p></Card>
          <Card><p className="font-bold text-stone-500">등록 학생</p><p className="mt-2 text-3xl font-black">{students.length}명</p></Card>
          <Card><p className="font-bold text-stone-500">거래 수</p><p className="mt-2 text-3xl font-black">{transactions.length}건</p></Card>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <LinkButton href="/admin/students">학생 관리</LinkButton>
          <LinkButton href="/admin/reward">귤머니 지급</LinkButton>
          <LinkButton href="/admin/store">귤 장터 결제</LinkButton>
          <LinkButton href="/admin/items">상품 관리</LinkButton>
          <LinkButton href="/admin/transactions">거래 내역</LinkButton>
          <LinkButton href="/admin/stats">통계</LinkButton>
        </div>
      </AdminPage>
    </Shell>
  );
}
