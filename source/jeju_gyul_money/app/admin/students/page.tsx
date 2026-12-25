"use client";

import { useMemo, useState } from "react";
import { AdminPage } from "@/components/admin";
import { Button, Card, Field, inputClass, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function StudentsPage() {
  const { students, addStudent, updateStudent, importStudentsCsv } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<number | "all">("all");
  const [csv, setCsv] = useState("");
  const [form, setForm] = useState({ classNumber: 1, groupNumber: 1, studentNumber: 1, name: "" });
  const classes = useMemo(() => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b), [students]);
  const filtered = useMemo(() => students.filter((student) => {
    const text = `${student.name} ${student.classNumber} ${student.groupNumber} ${student.letterGroup ?? ""} ${student.studentNumber}`;
    return (filter === "all" || student.classNumber === filter) && text.includes(query);
  }).sort((a, b) => a.classNumber - b.classNumber || a.groupNumber - b.groupNumber || a.studentNumber - b.studentNumber), [students, filter, query]);

  return (
    <Shell title="학생 관리 🍊">
      <AdminPage requireAdmin>
        <Card>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="학생 검색"><input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="이름 / 반 / 조 / 번호" /></Field>
            <Field label="반 필터"><select className={inputClass} value={filter} onChange={(event) => setFilter(event.target.value === "all" ? "all" : Number(event.target.value))}><option value="all">전체</option>{classes.map((n) => <option key={n} value={n}>{n}반</option>)}</select></Field>
          </div>
        </Card>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <Card>
            <h2 className="mb-3 text-xl font-black">학생 추가</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="반"><input className={inputClass} type="number" value={form.classNumber} onChange={(e) => setForm({ ...form, classNumber: Number(e.target.value) })} /></Field>
              <Field label="조"><input className={inputClass} type="number" value={form.groupNumber} onChange={(e) => setForm({ ...form, groupNumber: Number(e.target.value) })} /></Field>
              <Field label="번호"><input className={inputClass} type="number" value={form.studentNumber} onChange={(e) => setForm({ ...form, studentNumber: Number(e.target.value) })} /></Field>
              <Field label="이름"><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            </div>
            <Button className="mt-3 w-full" disabled={!form.name} onClick={async () => { await addStudent(form); setForm({ classNumber: 1, groupNumber: 1, studentNumber: 1, name: "" }); }}>학생 추가</Button>
            <h2 className="mb-3 mt-6 text-xl font-black">CSV 등록</h2>
            <textarea className={`${inputClass} min-h-36 w-full`} value={csv} onChange={(event) => setCsv(event.target.value)} placeholder={"class,group,number,name\n1,1,1,예시사용자"} />
            <Button className="mt-3 w-full" onClick={async () => { await importStudentsCsv(csv); setCsv(""); }}>CSV 가져오기</Button>
          </Card>
          <Card>
            <h2 className="mb-3 text-xl font-black">학생 목록</h2>
            <div className="grid max-h-[38rem] gap-2 overflow-auto pr-1">
              {filtered.map((student) => (
                <div key={student.id} className="grid gap-2 rounded-lg bg-orange-50 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <strong>{student.classNumber}반 / {student.groupNumber}조 / {student.letterGroup ?? "-"}조 / {student.studentNumber}번 {student.name}</strong>
                    <p className="text-sm font-bold text-stone-500">잔액 <Money value={student.balance} /> · 누적 <Money value={student.totalEarned} /></p>
                  </div>
                  <Button variant="secondary" onClick={() => { void updateStudent({ ...student, name: window.prompt("이름 수정", student.name) || student.name }); }}>수정</Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </AdminPage>
    </Shell>
  );
}
