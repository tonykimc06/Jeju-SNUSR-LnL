"use client";

import { useMemo, useState } from "react";
import { AdminPage } from "@/components/admin";
import { StudentPicker } from "@/components/student-picker";
import { Button, Card, Field, inputClass, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

const amounts = [30, 50, 70, 100, 150];
const reasons = ["OX 퀴즈 정답", "환경 키워드 발표", "가사 아이디어 제출", "4음보 가사 완성", "콘티 완성", "촬영 참여", "환경 메시지 우수"];

export default function RewardPage() {
  const { students, rewardStudent } = useApp();
  const [classNumber, setClassNumber] = useState<number | "all">("all");
  const [groupNumber, setGroupNumber] = useState<number | "all">("all");
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState(50);
  const [reason, setReason] = useState("OX 퀴즈 정답");
  const [success, setSuccess] = useState("");
  const student = useMemo(() => students.find((item) => item.id === studentId), [students, studentId]);
  return (
    <Shell title="귤머니 지급 🍊">
      <AdminPage requireAdmin>
        <Card>
          <StudentPicker
            students={students}
            classNumber={classNumber}
            groupNumber={groupNumber}
            studentId={studentId}
            onClass={(value) => { setClassNumber(value); setSuccess(""); }}
            onGroup={(value) => { setGroupNumber(value); setSuccess(""); }}
            onStudent={(value) => { setStudentId(value); setSuccess(""); }}
          />
          {student ? <p className="mt-4 rounded-lg bg-green-50 p-3 font-bold">{student.name} 현재 잔액 <Money value={student.balance} /></p> : null}
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div><h2 className="mb-2 font-black">지급 금액</h2><div className="flex flex-wrap gap-2">{amounts.map((item) => <Button key={item} variant={amount === item ? "primary" : "secondary"} onClick={() => { setAmount(item); setSuccess(""); }}>+{item}</Button>)}</div><Field label="직접 입력"><input className={inputClass} type="number" value={amount} onChange={(e) => { setAmount(Number(e.target.value)); setSuccess(""); }} /></Field></div>
            <div><h2 className="mb-2 font-black">지급 사유</h2><div className="flex flex-wrap gap-2">{reasons.map((item) => <Button key={item} variant={reason === item ? "primary" : "secondary"} onClick={() => { setReason(item); setSuccess(""); }}>{item}</Button>)}</div><Field label="직접 입력"><input className={inputClass} value={reason} onChange={(e) => { setReason(e.target.value); setSuccess(""); }} /></Field></div>
          </div>
          {success ? (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-center">
              <p className="text-2xl font-black text-green-800">지급 완료</p>
              <p className="mt-1 font-bold text-green-700">{success}</p>
            </div>
          ) : null}
          <Button
            className="mt-5 w-full"
            disabled={!student || amount <= 0 || !reason}
            onClick={async () => {
              if (!student) return;
              const result = await rewardStudent(student.id, amount, reason);
              setSuccess(result.ok ? `${student.name}에게 +${amount.toLocaleString()}귤 지급 (${reason})` : result.message);
            }}
          >
            지급하기
          </Button>
        </Card>
      </AdminPage>
    </Shell>
  );
}
