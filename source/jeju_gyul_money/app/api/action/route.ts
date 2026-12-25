import { NextResponse } from "next/server";
import { readSharedState, writeSharedState } from "@/lib/server-state";
import { callSupabaseAction, hasSupabaseConfig, readSupabaseState } from "@/lib/supabase-state";
import type { Item, Student } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

function id(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

type ActionBody =
  | { type: "addStudent"; student: Omit<Student, "id" | "balance" | "totalEarned" | "totalSpent" | "createdAt" | "updatedAt"> }
  | { type: "updateStudent"; student: Student }
  | { type: "importStudents"; students: Omit<Student, "id" | "balance" | "totalEarned" | "totalSpent" | "createdAt" | "updatedAt">[] }
  | { type: "rewardStudents"; studentIds: string[]; amount: number; reason: string; createdBy: string }
  | { type: "purchaseCart"; studentId: string; lines: { itemId?: string; quantity: number; amount: number; reason: string }[]; createdBy: string }
  | { type: "cancelTransaction"; transactionId: string; cancelledBy: string }
  | { type: "upsertItem"; item: Omit<Item, "id" | "createdAt" | "updatedAt"> & { id?: string } };

async function handleSupabaseAction(body: ActionBody) {
  if (body.type === "rewardStudents") {
    const result = await callSupabaseAction<{ ok: boolean; message: string }>("gyul_reward_students", {
      p_student_ids: body.studentIds,
      p_amount: body.amount,
      p_reason: body.reason,
      p_created_by: body.createdBy,
    });
    return { ...result, state: await readSupabaseState() };
  }

  if (body.type === "purchaseCart") {
    const result = await callSupabaseAction<{ ok: boolean; message: string; transaction_ids?: string[] }>("gyul_purchase_cart", {
      p_student_id: body.studentId,
      p_lines: body.lines,
      p_created_by: body.createdBy,
    });
    return { ...result, transactionIds: result.transaction_ids, state: await readSupabaseState() };
  }

  if (body.type === "cancelTransaction") {
    const result = await callSupabaseAction<{ ok: boolean; message: string }>("gyul_cancel_transaction", {
      p_transaction_id: body.transactionId,
      p_cancelled_by: body.cancelledBy,
    });
    return { ...result, state: await readSupabaseState() };
  }

  const supabase = (await import("@/lib/supabase-state")).getSupabaseAdmin();
  if (body.type === "addStudent") {
    const { error } = await supabase.from("students").insert({
      name: body.student.name,
      class_number: body.student.classNumber,
      group_number: body.student.groupNumber,
      letter_group: body.student.letterGroup,
      student_number: body.student.studentNumber,
    });
    if (error) throw new Error(error.message);
  }

  if (body.type === "updateStudent") {
    const { error } = await supabase.from("students").update({
      name: body.student.name,
      class_number: body.student.classNumber,
      group_number: body.student.groupNumber,
      letter_group: body.student.letterGroup,
      student_number: body.student.studentNumber,
      balance: body.student.balance,
      total_earned: body.student.totalEarned,
      total_spent: body.student.totalSpent,
      updated_at: nowIso(),
    }).eq("id", body.student.id);
    if (error) throw new Error(error.message);
  }

  if (body.type === "importStudents") {
    const { error } = await supabase.from("students").insert(body.students.map((student) => ({
      name: student.name,
      class_number: student.classNumber,
      group_number: student.groupNumber,
      letter_group: student.letterGroup,
      student_number: student.studentNumber,
    })));
    if (error) throw new Error(error.message);
  }

  if (body.type === "upsertItem") {
    const payload = {
      id: body.item.id,
      name: body.item.name,
      price: body.item.price,
      stock: body.item.stock,
      is_active: body.item.isActive,
      updated_at: nowIso(),
    };
    const { error } = await supabase.from("items").upsert(payload);
    if (error) throw new Error(error.message);
  }

  return { ok: true, message: "저장 완료", state: await readSupabaseState() };
}

async function handleLocalAction(body: ActionBody) {
  const state = await readSharedState();

  if (body.type === "addStudent") {
    state.students.push({
      ...body.student,
      id: id("student"),
      balance: 0,
      totalEarned: 0,
      totalSpent: 0,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  }

  if (body.type === "updateStudent") {
    state.students = state.students.map((student) =>
      student.id === body.student.id ? { ...body.student, updatedAt: nowIso() } : student,
    );
  }

  if (body.type === "importStudents") {
    state.students.push(...body.students.map((student) => ({
      ...student,
      id: id("student"),
      balance: 0,
      totalEarned: 0,
      totalSpent: 0,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    })));
  }

  if (body.type === "rewardStudents") {
    state.students = state.students.map((student) =>
      body.studentIds.includes(student.id)
        ? { ...student, balance: student.balance + body.amount, totalEarned: student.totalEarned + body.amount, updatedAt: nowIso() }
        : student,
    );
    state.transactions = [
      ...body.studentIds.map((studentId) => ({
        id: id("tx"),
        studentId,
        amount: body.amount,
        type: "reward" as const,
        reason: body.reason,
        createdBy: body.createdBy,
        createdAt: nowIso(),
        isCancelled: false,
      })),
      ...state.transactions,
    ];
  }

  if (body.type === "purchaseCart") {
    const student = state.students.find((candidate) => candidate.id === body.studentId);
    const validLines = body.lines.filter((line) => line.quantity > 0 && line.amount > 0);
    const totalAmount = validLines.reduce((sum, line) => sum + line.amount * line.quantity, 0);
    const stockByItem = validLines.reduce<Record<string, number>>((acc, line) => {
      if (!line.itemId) return acc;
      acc[line.itemId] = (acc[line.itemId] ?? 0) + line.quantity;
      return acc;
    }, {});

    if (!student) return { ok: false, message: "학생을 선택해주세요.", state };
    if (!validLines.length) return { ok: false, message: "상품을 선택해주세요.", state };
    if (student.balance < totalAmount) return { ok: false, message: "잔액이 부족합니다.", state };
    for (const [itemId, quantity] of Object.entries(stockByItem)) {
      const item = state.items.find((candidate) => candidate.id === itemId);
      if (!item || !item.isActive) return { ok: false, message: "판매 중이 아닌 상품이 포함되어 있습니다.", state };
      if (item.stock < quantity) return { ok: false, message: `${item.name} 재고가 부족합니다.`, state };
    }

    const transactionIds = validLines.map(() => id("tx"));
    state.students = state.students.map((candidate) =>
      candidate.id === body.studentId
        ? { ...candidate, balance: candidate.balance - totalAmount, totalSpent: candidate.totalSpent + totalAmount, updatedAt: nowIso() }
        : candidate,
    );
    state.items = state.items.map((item) =>
      stockByItem[item.id] ? { ...item, stock: item.stock - stockByItem[item.id], updatedAt: nowIso() } : item,
    );
    state.transactions = [
      ...validLines.map((line, index) => ({
        id: transactionIds[index],
        studentId: body.studentId,
        amount: -(line.amount * line.quantity),
        type: "purchase" as const,
        reason: line.quantity > 1 ? `${line.reason} x${line.quantity}` : line.reason,
        itemId: line.itemId,
        itemQuantity: line.quantity,
        createdBy: body.createdBy,
        createdAt: nowIso(),
        isCancelled: false,
      })),
      ...state.transactions,
    ];
    await writeSharedState(state);
    return { ok: true, message: "결제 완료", transactionIds, state };
  }

  if (body.type === "cancelTransaction") {
    const tx = state.transactions.find((transaction) => transaction.id === body.transactionId);
    if (!tx || tx.isCancelled) return { ok: false, message: "이미 취소됐거나 없는 거래입니다.", state };
    state.students = state.students.map((student) => {
      if (student.id !== tx.studentId) return student;
      if (tx.type === "purchase") {
        return { ...student, balance: student.balance + Math.abs(tx.amount), totalSpent: Math.max(0, student.totalSpent - Math.abs(tx.amount)), updatedAt: nowIso() };
      }
      if (tx.type === "reward") {
        return { ...student, balance: Math.max(0, student.balance - tx.amount), totalEarned: Math.max(0, student.totalEarned - tx.amount), updatedAt: nowIso() };
      }
      return student;
    });
    state.items = state.items.map((item) =>
      item.id === tx.itemId ? { ...item, stock: item.stock + (tx.itemQuantity ?? 1), updatedAt: nowIso() } : item,
    );
    state.transactions = state.transactions.map((transaction) =>
      transaction.id === tx.id ? { ...transaction, isCancelled: true, cancelledAt: nowIso(), cancelledBy: body.cancelledBy } : transaction,
    );
  }

  if (body.type === "upsertItem") {
    if (body.item.id) {
      state.items = state.items.map((item) =>
        item.id === body.item.id ? { ...item, ...body.item, updatedAt: nowIso() } : item,
      );
    } else {
      state.items.push({ ...body.item, id: id("item"), createdAt: nowIso(), updatedAt: nowIso() });
    }
  }

  await writeSharedState(state);
  return { ok: true, message: "저장 완료", state };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ActionBody;
    const result = hasSupabaseConfig() ? await handleSupabaseAction(body) : await handleLocalAction(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
