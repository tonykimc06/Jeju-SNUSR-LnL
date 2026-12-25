"use client";

import { useMemo, useState } from "react";
import { AdminPage } from "@/components/admin";
import { StudentPicker } from "@/components/student-picker";
import { Button, Card, Field, inputClass, Money, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

type CartLine = {
  cartId: string;
  itemId?: string;
  name: string;
  price: number;
  quantity: number;
  reason: string;
};

export default function StorePage() {
  const { students, items, purchaseCart, cancelTransaction } = useApp();
  const [classNumber, setClassNumber] = useState<number | "all">("all");
  const [groupNumber, setGroupNumber] = useState<number | "all">("all");
  const [studentId, setStudentId] = useState("");
  const [directAmount, setDirectAmount] = useState(0);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [message, setMessage] = useState("");
  const [lastSaleTxIds, setLastSaleTxIds] = useState<string[]>([]);
  const student = useMemo(() => students.find((item) => item.id === studentId), [students, studentId]);
  const totalAmount = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);

  function cartId(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function addItem(itemId: string) {
    const item = items.find((target) => target.id === itemId);
    if (!item) return;
    setMessage("");
    setCart((prev) => {
      const existing = prev.find((line) => line.itemId === itemId);
      const currentQuantity = existing?.quantity ?? 0;
      if (currentQuantity >= item.stock) return prev;
      if (existing) {
        return prev.map((line) => (line.itemId === itemId ? { ...line, quantity: line.quantity + 1 } : line));
      }
      return [...prev, { cartId: cartId("item"), itemId, name: item.name, price: item.price, quantity: 1, reason: `${item.name} 구매` }];
    });
  }

  function changeQuantity(lineId: string, nextQuantity: number) {
    setMessage("");
    setCart((prev) =>
      prev.flatMap((line) => {
        if (line.cartId !== lineId) return [line];
        const stock = line.itemId ? items.find((item) => item.id === line.itemId)?.stock ?? line.quantity : 99;
        const quantity = Math.max(0, Math.min(stock, nextQuantity));
        return quantity > 0 ? [{ ...line, quantity }] : [];
      }),
    );
  }

  function addDirectCharge() {
    if (directAmount <= 0) return;
    setMessage("");
    setCart((prev) => [
      ...prev,
      {
        cartId: cartId("direct"),
        name: "직접 차감",
        price: directAmount,
        quantity: 1,
        reason: "직접 차감",
      },
    ]);
    setDirectAmount(0);
  }

  return (
    <Shell title="귤 장터 결제 🍊">
      <AdminPage>
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <h2 className="mb-3 text-xl font-black">학생 선택</h2>
            <StudentPicker students={students} classNumber={classNumber} groupNumber={groupNumber} studentId={studentId} onClass={setClassNumber} onGroup={setGroupNumber} onStudent={setStudentId} />
            {student ? (
              <div className="mt-4 rounded-lg bg-green-50 p-4">
                <h3 className="text-2xl font-black">{student.name}</h3>
                <p className="font-bold text-stone-500">{student.classNumber}반 / {student.groupNumber}조 / {student.letterGroup ?? "-"}조 / {student.studentNumber}번</p>
                <p className="mt-3 text-xl text-orange-600">현재 잔액 <Money value={student.balance} /></p>
              </div>
            ) : null}
          </Card>
          <Card>
            <h2 className="mb-3 text-xl font-black">상품 선택</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.filter((target) => target.isActive).map((target) => {
                const selectedQuantity = cart.find((line) => line.itemId === target.id)?.quantity ?? 0;
                const remainingStock = target.stock - selectedQuantity;
                return (
                  <button
                    key={target.id}
                    className="focus-ring grid min-h-32 gap-2 rounded-lg border-2 border-orange-200 bg-white p-4 text-left shadow-sm transition hover:border-orange-400 hover:bg-orange-50 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:opacity-60"
                    disabled={target.stock <= 0 || remainingStock <= 0}
                    onClick={() => addItem(target.id)}
                  >
                    <span className="text-lg font-black text-stone-950">{target.name}</span>
                    <span className="text-2xl font-black text-orange-600">{target.price.toLocaleString()}귤</span>
                    <span className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-sm font-black text-green-800">
                      <span>재고</span>
                      <span>{remainingStock}개</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <Field label="직접 차감"><input className={inputClass} type="number" value={directAmount} onChange={(e) => setDirectAmount(Number(e.target.value))} /></Field>
              <Button variant="secondary" className="self-end" disabled={directAmount <= 0} onClick={addDirectCharge}>추가</Button>
            </div>
            <div className="mt-5 rounded-lg bg-orange-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-xl font-black">결제 목록</h3>
                <Button variant="secondary" disabled={!cart.length} onClick={() => { setCart([]); setMessage(""); }}>비우기</Button>
              </div>
              {cart.length ? (
                <div className="grid gap-2">
                  {cart.map((line) => (
                    <div key={line.cartId} className="grid gap-2 rounded-lg bg-white p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div>
                        <p className="font-black">{line.name}</p>
                        <p className="text-sm font-bold text-stone-500">{line.price.toLocaleString()}귤 x {line.quantity} = {(line.price * line.quantity).toLocaleString()}귤</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" onClick={() => changeQuantity(line.cartId, line.quantity - 1)}>-</Button>
                        <span className="w-8 text-center font-black">{line.quantity}</span>
                        <Button variant="secondary" disabled={!line.itemId} onClick={() => changeQuantity(line.cartId, line.quantity + 1)}>+</Button>
                      </div>
                    </div>
                  ))}
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-4 py-3 text-xl">
                    <strong>합계</strong>
                    <Money value={totalAmount} />
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-orange-200 bg-white p-5 text-center font-bold text-stone-500">상품을 누르면 여기에 누적됩니다.</p>
              )}
            </div>
            {message ? <p className={`mt-4 rounded-lg p-4 font-black ${message.includes("부족") || message.includes("없") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>{message}</p> : null}
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button disabled={!student || totalAmount <= 0} onClick={async () => {
                const result = await purchaseCart(studentId, cart.map((line) => ({ itemId: line.itemId, quantity: line.quantity, amount: line.price, reason: line.reason })));
                setMessage(result.message);
                if (result.ok) {
                  setLastSaleTxIds(result.transactionIds ?? []);
                  setCart([]);
                }
              }}>결제하기</Button>
              <Button variant="danger" disabled={!lastSaleTxIds.length} onClick={async () => {
                await Promise.all(lastSaleTxIds.map((transactionId) => cancelTransaction(transactionId)));
                setMessage("마지막 결제를 취소하고 잔액과 재고를 복구했습니다.");
                setLastSaleTxIds([]);
              }}>마지막 결제 취소</Button>
            </div>
          </Card>
        </div>
      </AdminPage>
    </Shell>
  );
}
