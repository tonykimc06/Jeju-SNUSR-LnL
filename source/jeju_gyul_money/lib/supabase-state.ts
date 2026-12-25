import { createClient } from "@supabase/supabase-js";
import { initialAdmins } from "@/lib/seed";
import type { Item, Mission, Student, Transaction } from "@/lib/types";
import type { SharedState } from "@/lib/server-state";

type StudentRow = {
  id: string;
  name: string;
  class_number: number;
  group_number: number;
  letter_group: string | null;
  student_number: number;
  balance: number;
  total_earned: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
};

type ItemRow = {
  id: string;
  name: string;
  price: number;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type MissionRow = {
  id: string;
  title: string;
  reward: number;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type TransactionRow = {
  id: string;
  student_id: string;
  amount: number;
  type: Transaction["type"];
  reason: string;
  item_id: string | null;
  item_quantity: number;
  created_by: string;
  created_at: string;
  is_cancelled: boolean;
  cancelled_at: string | null;
  cancelled_by: string | null;
};

export function hasSupabaseConfig() {
  return Boolean(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are missing");
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function mapStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.name,
    classNumber: row.class_number,
    groupNumber: row.group_number,
    letterGroup: row.letter_group ?? undefined,
    studentNumber: row.student_number,
    balance: row.balance,
    totalEarned: row.total_earned,
    totalSpent: row.total_spent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapItem(row: ItemRow): Item {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    stock: row.stock,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMission(row: MissionRow): Mission {
  return {
    id: row.id,
    title: row.title,
    reward: row.reward,
    description: row.description,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    studentId: row.student_id,
    amount: row.amount,
    type: row.type,
    reason: row.reason,
    itemId: row.item_id ?? undefined,
    itemQuantity: row.item_quantity,
    createdBy: row.created_by,
    createdAt: row.created_at,
    isCancelled: row.is_cancelled,
    cancelledAt: row.cancelled_at ?? undefined,
    cancelledBy: row.cancelled_by ?? undefined,
  };
}

export async function readSupabaseState(): Promise<SharedState> {
  const supabase = getSupabaseAdmin();
  const [students, items, missions, transactions] = await Promise.all([
    supabase.from("students").select("*").order("class_number").order("student_number"),
    supabase.from("items").select("*").order("created_at"),
    supabase.from("missions").select("*").order("reward"),
    supabase.from("transactions").select("*").order("created_at", { ascending: false }).limit(500),
  ]);

  for (const result of [students, items, missions, transactions]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    students: (students.data ?? []).map((row) => mapStudent(row as StudentRow)),
    items: (items.data ?? []).map((row) => mapItem(row as ItemRow)),
    missions: (missions.data ?? []).map((row) => mapMission(row as MissionRow)),
    admins: initialAdmins,
    transactions: (transactions.data ?? []).map((row) => mapTransaction(row as TransactionRow)),
  };
}

export async function callSupabaseAction<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}
