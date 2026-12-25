"use client";

import { useMemo, useState } from "react";
import { AdminPage } from "@/components/admin";
import { Button, Card, Field, inputClass, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function BulkRewardPage() {
  const { students, rewardStudents } = useApp();
  const [classNumber, setClassNumber] = useState<number | "all">("all");
  const [groupNumber, setGroupNumber] = useState<number | "all">("all");
  const [letterGroup, setLetterGroup] = useState<string | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [amount, setAmount] = useState(50);
  const [reason, setReason] = useState("팀 활동 참여");
  const [success, setSuccess] = useState("");
  const classes = useMemo(() => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b), [students]);
  const groups = useMemo(
    () =>
      Array.from(new Set(students.filter((student) => classNumber === "all" || student.classNumber === classNumber).map((student) => student.groupNumber))).sort(
        (a, b) => a - b,
      ),
    [students, classNumber],
  );
  const letterGroups = useMemo(
    () =>
      Array.from(
        new Set(
          students
            .filter((student) => classNumber === "all" || student.classNumber === classNumber)
            .map((student) => student.letterGroup)
            .filter((item): item is string => Boolean(item)),
        ),
      ).sort(),
    [students, classNumber],
  );
  const filtered = useMemo(
    () =>
      students.filter(
        (student) =>
          (classNumber === "all" || student.classNumber === classNumber) &&
          (groupNumber === "all" || student.groupNumber === groupNumber) &&
          (letterGroup === "all" || student.letterGroup === letterGroup),
      ),
    [students, classNumber, groupNumber, letterGroup],
  );
  return (
    <Shell title="단체 지급 🍊">
      <AdminPage requireAdmin>
        <Card>
          <div className="grid gap-3 sm:grid-cols-5">
            <Field label="반"><select className={inputClass} value={classNumber} onChange={(e) => { setClassNumber(e.target.value === "all" ? "all" : Number(e.target.value)); setSuccess(""); }}><option value="all">전체</option>{classes.map((n) => <option key={n} value={n}>{n}반</option>)}</select></Field>
            <Field label="조"><select className={inputClass} value={groupNumber} onChange={(e) => { setGroupNumber(e.target.value === "all" ? "all" : Number(e.target.value)); setSuccess(""); }}><option value="all">전체</option>{groups.map((n) => <option key={n} value={n}>{n}조</option>)}</select></Field>
            <Field label="A-F조"><select className={inputClass} value={letterGroup} onChange={(e) => { setLetterGroup(e.target.value); setSuccess(""); }}><option value="all">전체</option>{letterGroups.map((n) => <option key={n} value={n}>{n}조</option>)}</select></Field>
            <Field label="금액"><input className={inputClass} type="number" value={amount} onChange={(e) => { setAmount(Number(e.target.value)); setSuccess(""); }} /></Field>
            <Field label="사유"><input className={inputClass} value={reason} onChange={(e) => { setReason(e.target.value); setSuccess(""); }} /></Field>
          </div>
          <div className="mt-4 flex gap-2"><Button variant="secondary" onClick={() => { setSelected(filtered.map((student) => student.id)); setSuccess(""); }}>전체 선택</Button><Button variant="secondary" onClick={() => { setSelected([]); setSuccess(""); }}>선택 해제</Button></div>
          <div className="mt-4 grid max-h-[24rem] gap-2 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((student) => <label key={student.id} className="flex items-center gap-3 rounded-lg bg-orange-50 p-3 font-bold"><input type="checkbox" checked={selected.includes(student.id)} onChange={(e) => { setSelected((prev) => e.target.checked ? [...prev, student.id] : prev.filter((id) => id !== student.id)); setSuccess(""); }} />{student.classNumber}반 {student.groupNumber}조/{student.letterGroup ?? "-"}조 {student.studentNumber}번 {student.name}</label>)}
          </div>
          {success ? (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-center">
              <p className="text-2xl font-black text-green-800">일괄 지급 완료</p>
              <p className="mt-1 font-bold text-green-700">{success}</p>
            </div>
          ) : null}
          <Button
            className="mt-5 w-full"
            disabled={!selected.length || amount <= 0 || !reason}
            onClick={async () => {
              const result = await rewardStudents(selected, amount, reason);
              setSuccess(result.ok ? `${selected.length}명에게 1인당 +${amount.toLocaleString()}귤 지급 (${reason})` : result.message);
            }}
          >
            일괄 지급
          </Button>
        </Card>
      </AdminPage>
    </Shell>
  );
}
