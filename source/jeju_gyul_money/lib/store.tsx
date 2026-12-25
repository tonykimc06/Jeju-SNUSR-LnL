"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createInitialState, initialAdmins } from "@/lib/seed";
import type { AdminUser, Item, Student } from "@/lib/types";

type AppState = ReturnType<typeof createInitialState>;
type NewStudent = Omit<Student, "id" | "balance" | "totalEarned" | "totalSpent" | "createdAt" | "updatedAt">;

type AppContextValue = AppState & {
  hydrated: boolean;
  currentAdmin: AdminUser | null;
  login: (loginId: string, password: string) => boolean;
  logout: () => void;
  canManage: boolean;
  canUseStore: boolean;
  findStudent: (classNumber: number, studentNumber: number, name: string) => Student | undefined;
  addStudent: (student: NewStudent) => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  importStudentsCsv: (csv: string) => Promise<number>;
  rewardStudent: (studentId: string, amount: number, reason: string) => Promise<{ ok: boolean; message: string }>;
  rewardStudents: (studentIds: string[], amount: number, reason: string) => Promise<{ ok: boolean; message: string }>;
  purchase: (studentId: string, itemId: string | undefined, amount: number, reason: string) => Promise<{ ok: boolean; message: string; transactionId?: string }>;
  purchaseCart: (
    studentId: string,
    lines: { itemId?: string; quantity: number; amount: number; reason: string }[],
  ) => Promise<{ ok: boolean; message: string; transactionIds?: string[] }>;
  cancelTransaction: (transactionId: string) => Promise<{ ok: boolean; message: string }>;
  upsertItem: (item: Omit<Item, "id" | "createdAt" | "updatedAt"> & { id?: string }) => Promise<void>;
};

const StoreContext = createContext<AppContextValue | null>(null);
const adminKey = "gyul-money-admin-v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    async function loadState() {
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to load shared state");
        const sharedState = (await response.json()) as AppState;
        setState({ ...sharedState, admins: initialAdmins });
      } catch {
        setState(createInitialState());
      } finally {
        setHydrated(true);
      }
    }
    const savedAdmin = window.localStorage.getItem(adminKey);
    if (savedAdmin) {
      const parsedAdmin = JSON.parse(savedAdmin) as AdminUser;
      setCurrentAdmin(initialAdmins.find((admin) => admin.loginId === parsedAdmin.loginId) ?? null);
    }
    void loadState();
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("gyul-money-state-cache-v2", JSON.stringify(state));
  }, [state, hydrated]);

  const canManage = currentAdmin?.role === "admin";
  const canUseStore = currentAdmin?.role === "admin" || currentAdmin?.role === "store";

  const value = useMemo<AppContextValue>(() => {
    const runAction = async <T extends { ok?: boolean; message?: string; state?: AppState }>(
      payload: Record<string, unknown>,
    ): Promise<T> => {
      const response = await fetch("/api/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as T;
      if (result.state) setState({ ...result.state, admins: initialAdmins });
      if (!response.ok) throw new Error(result.message ?? "처리 중 오류가 발생했습니다.");
      return result;
    };

    const saveAdmin = (admin: AdminUser | null) => {
      setCurrentAdmin(admin);
      if (admin) window.localStorage.setItem(adminKey, JSON.stringify(admin));
      else window.localStorage.removeItem(adminKey);
    };

    return {
      ...state,
      hydrated,
      currentAdmin,
      canManage,
      canUseStore,
      login(loginId, password) {
        const cleanLoginId = loginId.trim();
        const cleanPassword = password.trim();
        const admin = initialAdmins.find((item) => item.loginId === cleanLoginId);
        if (!admin || cleanLoginId !== cleanPassword) return false;
        saveAdmin(admin);
        return true;
      },
      logout() {
        saveAdmin(null);
      },
      findStudent(classNumber, studentNumber, name) {
        return state.students.find(
          (student) =>
            student.classNumber === classNumber &&
            student.studentNumber === studentNumber &&
            student.name.trim() === name.trim(),
        );
      },
      async addStudent(student) {
        await runAction({ type: "addStudent", student });
      },
      async updateStudent(student) {
        await runAction({ type: "updateStudent", student });
      },
      async importStudentsCsv(csv) {
        const rows = csv.trim().split(/\r?\n/).slice(1);
        const parsed = rows
          .map((row) => row.split(",").map((cell) => cell.trim()))
          .filter((cols) => cols.length >= 4)
          .map(([classNumber, groupNumber, studentNumber, name]) => ({
            classNumber: Number(classNumber),
            groupNumber: Number(groupNumber),
            studentNumber: Number(studentNumber),
            name,
          }))
          .filter((student) => student.name && student.classNumber && student.groupNumber && student.studentNumber);
        await runAction({ type: "importStudents", students: parsed });
        return parsed.length;
      },
      async rewardStudent(studentId, amount, reason) {
        return runAction<{ ok: boolean; message: string; state?: AppState }>({
          type: "rewardStudents",
          studentIds: [studentId],
          amount,
          reason,
          createdBy: currentAdmin?.name ?? "관리자",
        });
      },
      async rewardStudents(studentIds, amount, reason) {
        const actor = currentAdmin?.name ?? "관리자";
        return runAction<{ ok: boolean; message: string; state?: AppState }>({
          type: "rewardStudents",
          studentIds,
          amount,
          reason,
          createdBy: actor,
        });
      },
      async purchase(studentId, itemId, amount, reason) {
        const result = await runAction<{ ok: boolean; message: string; transactionIds?: string[]; state?: AppState }>({
          type: "purchaseCart",
          studentId,
          lines: [{ itemId, amount, quantity: 1, reason }],
          createdBy: currentAdmin?.name ?? "상점 운영진",
        });
        return { ok: result.ok, message: result.message, transactionId: result.transactionIds?.[0] };
      },
      async purchaseCart(studentId, lines) {
        return runAction<{ ok: boolean; message: string; transactionIds?: string[]; state?: AppState }>({
          type: "purchaseCart",
          studentId,
          lines,
          createdBy: currentAdmin?.name ?? "상점 운영진",
        });
      },
      async cancelTransaction(transactionId) {
        return runAction<{ ok: boolean; message: string; state?: AppState }>({
          type: "cancelTransaction",
          transactionId,
          cancelledBy: currentAdmin?.name ?? "관리자",
        });
      },
      async upsertItem(input) {
        await runAction({ type: "upsertItem", item: input });
      },
    };
  }, [state, currentAdmin, hydrated, canManage, canUseStore]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
