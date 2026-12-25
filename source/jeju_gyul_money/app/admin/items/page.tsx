"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin";
import { Button, Card, Field, inputClass, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function ItemsPage() {
  const { items, upsertItem } = useApp();
  const [form, setForm] = useState({ id: "", name: "", price: 50, stock: 10, isActive: true });
  return (
    <Shell title="상품 관리 🍊">
      <AdminPage requireAdmin>
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <h2 className="mb-3 text-xl font-black">{form.id ? "상품 수정" : "상품 추가"}</h2>
            <div className="grid gap-3">
              <Field label="상품명"><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="가격"><input className={inputClass} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field>
              <Field label="재고"><input className={inputClass} type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></Field>
              <label className="flex items-center gap-3 font-bold"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />판매중</label>
            </div>
            <Button className="mt-4 w-full" disabled={!form.name} onClick={async () => { await upsertItem(form); setForm({ id: "", name: "", price: 50, stock: 10, isActive: true }); }}>저장</Button>
          </Card>
          <Card>
            <h2 className="mb-3 text-xl font-black">상품 목록</h2>
            <div className="grid gap-2">
              {items.map((item) => (
                <div key={item.id} className="grid gap-2 rounded-lg bg-orange-50 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div><strong>{item.name}</strong><p className="font-bold text-stone-500">가격 {item.price}귤 · 재고 {item.stock}개 · {item.isActive ? "판매중" : "비활성"}</p></div>
                  <Button variant="secondary" onClick={() => setForm({ id: item.id, name: item.name, price: item.price, stock: item.stock, isActive: item.isActive })}>수정</Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </AdminPage>
    </Shell>
  );
}
