"use client";

import { useMemo, useState } from "react";
import { Button, Card, Field, inputClass, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";
import type { Student } from "@/lib/types";

export default function StudentPage() {
  const { findStudent, students, transactions } = useApp();
  const [classNumber, setClassNumber] = useState(1);
  const [studentNumber, setStudentNumber] = useState("");
  const [name, setName] = useState("");
  const [result, setResult] = useState<Student | null>(null);
  const [searched, setSearched] = useState(false);

  const history = useMemo(
    () => transactions.filter((tx) => tx.studentId === result?.id && !tx.isCancelled).slice(0, 6),
    [transactions, result],
  );
  const classes = useMemo(() => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b), [students]);

  return (
    <Shell title="내 귤머니 확인 🍊">
      <Card>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="반 선택">
            <select className={inputClass} value={classNumber} onChange={(event) => setClassNumber(Number(event.target.value))}>
              {classes.map((item) => <option key={item} value={item}>{item}반</option>)}
            </select>
          </Field>
          <Field label="번호 입력">
            <input className={inputClass} inputMode="numeric" value={studentNumber} onChange={(event) => setStudentNumber(event.target.value)} placeholder="17" />
          </Field>
          <Field label="이름 입력">
            <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="예시사용자" />
          </Field>
          <Button className="self-end" onClick={() => {
            setResult(findStudent(classNumber, Number(studentNumber), name) ?? null);
            setSearched(true);
          }}>조회하기</Button>
        </div>
      </Card>
      {searched && !result ? <p className="mt-4 rounded-lg bg-red-50 p-4 font-bold text-red-700">일치하는 학생을 찾을 수 없습니다.</p> : null}
      {result ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <h2 className="text-2xl font-black">{result.name}</h2>
            <p className="mt-1 font-bold text-stone-500">{result.classNumber}반 / {result.groupNumber}조 / {result.letterGroup ?? "-"}조 / {result.studentNumber}번</p>
            <div className="mt-5 grid gap-3">
              <div className="rounded-lg bg-orange-50 p-4"><p className="text-sm font-bold text-stone-500">현재 잔액</p><p className="text-3xl font-black text-orange-600"><Money value={result.balance} /></p></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-green-50 p-4"><p className="text-sm font-bold text-stone-500">누적 획득</p><p className="text-xl font-black"><Money value={result.totalEarned} /></p></div>
                <div className="rounded-lg bg-amber-50 p-4"><p className="text-sm font-bold text-stone-500">누적 사용</p><p className="text-xl font-black"><Money value={result.totalSpent} /></p></div>
              </div>
            </div>
          </Card>
          <Card>
            <h3 className="mb-3 text-xl font-black">최근 내역</h3>
            <div className="grid gap-2">
              {history.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between rounded-lg bg-orange-50 px-4 py-3">
                  <span className="font-bold">{tx.reason}</span>
                  <Money value={tx.amount} signed />
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
    </Shell>
  );
}
