"use client";

import { useMemo, useState } from "react";
import { Button, Card, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function RankPage() {
  const { students } = useApp();
  const [filter, setFilter] = useState<number | "all">("all");
  const classes = useMemo(() => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b), [students]);
  const filtered = useMemo(() => students.filter((student) => filter === "all" || student.classNumber === filter), [students, filter]);
  const personal = [...filtered].sort((a, b) => b.totalEarned - a.totalEarned).slice(0, 20);
  const groups = Object.values(
    filtered.reduce<Record<string, { label: string; total: number }>>((acc, student) => {
      const key = `${student.classNumber}-${student.groupNumber}`;
      acc[key] ??= { label: `${student.classNumber}반 ${student.groupNumber}조`, total: 0 };
      acc[key].total += student.totalEarned;
      return acc;
    }, {}),
  ).sort((a, b) => b.total - a.total);
  const letterGroups = Object.values(
    filtered.reduce<Record<string, { label: string; total: number }>>((acc, student) => {
      if (!student.letterGroup) return acc;
      const key = `${student.classNumber}-${student.letterGroup}`;
      acc[key] ??= { label: `${student.classNumber}반 ${student.letterGroup}조`, total: 0 };
      acc[key].total += student.totalEarned;
      return acc;
    }, {}),
  ).sort((a, b) => b.total - a.total);

  return (
    <Shell title="귤머니 랭킹 🍊" eyebrow="기준: 누적 획득 귤머니">
      <div className="mb-5 flex flex-wrap gap-2">
        <Button variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>전체</Button>
        {classes.map((item) => <Button key={item} variant={filter === item ? "primary" : "secondary"} onClick={() => setFilter(item)}>{item}반</Button>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-black">개인 랭킹</h2>
          <div className="grid gap-2">
            {personal.map((student, index) => (
              <div key={student.id} className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-lg bg-white px-3 py-3 shadow-sm">
                <strong className="text-orange-600">{index + 1}위</strong>
                <div><p className="font-black">{student.name}</p><p className="text-sm font-bold text-stone-500">{student.classNumber}반 / {student.groupNumber}조 / {student.letterGroup ?? "-"}조 / {student.studentNumber}번</p></div>
                <Money value={student.totalEarned} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 text-xl font-black">조별 랭킹</h2>
          <div className="grid gap-2">
            {groups.map((group, index) => (
              <div key={group.label} className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-3">
                <span className="font-black">{index + 1}위 {group.label}</span>
                <Money value={group.total} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 text-xl font-black">A-F조별 랭킹</h2>
          <div className="grid gap-2">
            {letterGroups.map((group, index) => (
              <div key={group.label} className="flex items-center justify-between rounded-lg bg-orange-50 px-4 py-3">
                <span className="font-black">{index + 1}위 {group.label}</span>
                <Money value={group.total} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Shell>
  );
}
