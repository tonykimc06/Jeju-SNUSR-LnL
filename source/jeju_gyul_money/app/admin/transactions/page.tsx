"use client";

import { useMemo, useState } from "react";
import { AdminPage } from "@/components/admin";
import { Button, Card, Field, inputClass, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";
import type { TransactionType } from "@/lib/types";

export default function TransactionsPage() {
  const { transactions, students, cancelTransaction } = useApp();
  const [type, setType] = useState<TransactionType | "all" | "cancelled">("all");
  const [classNumber, setClassNumber] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const classes = useMemo(() => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b), [students]);
  const rows = useMemo(() => transactions.map((tx) => ({ tx, student: students.find((student) => student.id === tx.studentId) })).filter(({ tx, student }) => {
    const text = `${student?.name ?? ""} ${student?.studentNumber ?? ""} ${tx.reason}`;
    return (type === "all" || (type === "cancelled" ? tx.isCancelled : tx.type === type)) && (classNumber === "all" || student?.classNumber === classNumber) && text.includes(query);
  }), [transactions, students, type, classNumber, query]);

  function downloadCsv() {
    const header = "time,student,type,amount,reason,created_by,is_cancelled\n";
    const body = rows.map(({ tx, student }) => [tx.createdAt, student?.name ?? "", tx.type, tx.amount, tx.reason, tx.createdBy, tx.isCancelled].join(",")).join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "gyul-transactions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Shell title="거래 내역 🍊">
      <AdminPage requireAdmin>
        <Card>
          <div className="grid gap-3 lg:grid-cols-4">
            <Field label="구분"><select className={inputClass} value={type} onChange={(e) => setType(e.target.value as typeof type)}><option value="all">전체</option><option value="reward">지급</option><option value="purchase">구매</option><option value="refund">환불</option><option value="cancelled">취소</option></select></Field>
            <Field label="반"><select className={inputClass} value={classNumber} onChange={(e) => setClassNumber(e.target.value === "all" ? "all" : Number(e.target.value))}><option value="all">전체</option>{classes.map((n) => <option key={n} value={n}>{n}반</option>)}</select></Field>
            <Field label="검색"><input className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="학생 이름/번호/사유" /></Field>
            <Button className="self-end" onClick={downloadCsv}>CSV 다운로드</Button>
          </div>
        </Card>
        <Card className="mt-4">
          <div className="grid gap-2">
            {rows.map(({ tx, student }) => (
              <div key={tx.id} className={`grid gap-2 rounded-lg p-3 lg:grid-cols-[8rem_1fr_6rem_1fr_7rem_auto] lg:items-center ${tx.isCancelled ? "bg-stone-100 text-stone-500" : "bg-orange-50"}`}>
                <span className="font-bold">{new Date(tx.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="font-black">{student?.name} <small>{student?.classNumber}반 {student?.groupNumber}조/{student?.letterGroup ?? "-"}조 {student?.studentNumber}번</small></span>
                <span className="font-bold">{tx.type}</span>
                <span>{tx.reason}</span>
                <Money value={tx.amount} signed />
                <Button variant="danger" disabled={tx.isCancelled} onClick={() => { void cancelTransaction(tx.id); }}>취소</Button>
              </div>
            ))}
          </div>
        </Card>
      </AdminPage>
    </Shell>
  );
}
