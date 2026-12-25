export type AdminRole = "admin" | "store";
export type TransactionType = "reward" | "purchase" | "refund" | "adjustment";

export type Student = {
  id: string;
  name: string;
  classNumber: number;
  groupNumber: number;
  letterGroup?: string;
  studentNumber: number;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
};

export type Item = {
  id: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Mission = {
  id: string;
  title: string;
  reward: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  role: AdminRole;
  loginId: string;
};

export type Transaction = {
  id: string;
  studentId: string;
  amount: number;
  type: TransactionType;
  reason: string;
  itemId?: string;
  itemQuantity?: number;
  createdBy: string;
  createdAt: string;
  isCancelled: boolean;
  cancelledAt?: string;
  cancelledBy?: string;
};
