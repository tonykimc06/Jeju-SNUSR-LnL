"use client";

import { AdminPage } from "@/components/admin";
import { Card, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function StatsPage() {
  const { students, transactions, items } = useApp();
  const totalEarned = students.reduce((sum, student) => sum + student.totalEarned, 0);
  const totalSpent = students.reduce((sum, student) => sum + student.totalSpent, 0);
  const totalBalance = students.reduce((sum, student) => sum + student.balance, 0);
  const classStats = Object.values(students.reduce<Record<number, { label: string; total: number }>>((acc, student) => {
    acc[student.classNumber] ??= { label: `${student.classNumber}반`, total: 0 };
    acc[student.classNumber].total += student.totalEarned;
    return acc;
  }, {})).sort((a, b) => Number(a.label.replace("반", "")) - Number(b.label.replace("반", "")));
  const groupStats = Object.values(students.reduce<Record<string, { label: string; total: number }>>((acc, student) => {
    const key = `${student.classNumber}-${student.groupNumber}`;
    acc[key] ??= { label: `${student.classNumber}반 ${student.groupNumber}조`, total: 0 };
    acc[key].total += student.totalEarned;
    return acc;
  }, {})).sort((a, b) => b.total - a.total);
  const letterGroupStats = Object.values(students.reduce<Record<string, { label: string; total: number }>>((acc, student) => {
    if (!student.letterGroup) return acc;
    const key = `${student.classNumber}-${student.letterGroup}`;
    acc[key] ??= { label: `${student.classNumber}반 ${student.letterGroup}조`, total: 0 };
    acc[key].total += student.totalEarned;
    return acc;
  }, {})).sort((a, b) => b.total - a.total);
  const missions = Object.values(transactions.filter((tx) => tx.type === "reward" && !tx.isCancelled).reduce<Record<string, { reason: string; count: number }>>((acc, tx) => {
    acc[tx.reason] ??= { reason: tx.reason, count: 0 };
    acc[tx.reason].count += 1;
    return acc;
  }, {})).sort((a, b) => b.count - a.count).slice(0, 3);
  const popular = items.map((item) => ({
    name: item.name,
    sold: transactions
      .filter((tx) => tx.itemId === item.id && !tx.isCancelled)
      .reduce((sum, tx) => sum + (tx.itemQuantity ?? 1), 0),
  })).sort((a, b) => b.sold - a.sold).slice(0, 3);

  return (
    <Shell title="통계 🍊">
      <AdminPage requireAdmin>
        <div className="grid gap-3 sm:grid-cols-3">
          <Card><p className="font-bold text-stone-500">전체 지급 귤머니</p><p className="text-3xl font-black text-orange-600"><Money value={totalEarned} /></p></Card>
          <Card><p className="font-bold text-stone-500">전체 사용 귤머니</p><p className="text-3xl font-black"><Money value={totalSpent} /></p></Card>
          <Card><p className="font-bold text-stone-500">전체 잔여 귤머니</p><p className="text-3xl font-black text-green-700"><Money value={totalBalance} /></p></Card>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card><h2 className="mb-3 text-xl font-black">반별 누적 획득</h2>{classStats.map((row) => <p key={row.label} className="flex justify-between rounded-lg bg-orange-50 p-3 font-bold"><span>{row.label}</span><Money value={row.total} /></p>)}</Card>
          <Card><h2 className="mb-3 text-xl font-black">조별 누적 획득</h2>{groupStats.map((row) => <p key={row.label} className="flex justify-between rounded-lg bg-green-50 p-3 font-bold"><span>{row.label}</span><Money value={row.total} /></p>)}</Card>
          <Card><h2 className="mb-3 text-xl font-black">A-F조별 누적 획득</h2>{letterGroupStats.map((row) => <p key={row.label} className="flex justify-between rounded-lg bg-orange-50 p-3 font-bold"><span>{row.label}</span><Money value={row.total} /></p>)}</Card>
          <Card><h2 className="mb-3 text-xl font-black">가장 많이 수행한 미션</h2>{missions.map((row, index) => <p key={row.reason} className="rounded-lg bg-amber-50 p-3 font-bold">{index + 1}위 {row.reason} {row.count}회</p>)}</Card>
          <Card><h2 className="mb-3 text-xl font-black">장터 인기 상품</h2>{popular.map((row, index) => <p key={row.name} className="rounded-lg bg-orange-50 p-3 font-bold">{index + 1}위 {row.name} {row.sold}개 판매</p>)}</Card>
        </div>
      </AdminPage>
    </Shell>
  );
}
