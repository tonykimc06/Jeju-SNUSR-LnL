import type { AdminUser, Item, Mission, Student, Transaction } from "@/lib/types";

const now = () => new Date().toISOString();
const letterGroups = ["A", "B", "C", "D", "E", "F"];

const studentRoster = Array.from({ length: 12 }, (_, i) => ({
  classNumber: 1, studentNumber: i + 1, name: `체험학생 ${i+1}`
}));

export const initialAdmins: AdminUser[] = [];

export const initialItems: Item[] = [
  { id: "item-1", name: "초코바", price: 50, stock: 30, isActive: true, createdAt: now(), updatedAt: now() },
  { id: "item-2", name: "젤리", price: 50, stock: 25, isActive: true, createdAt: now(), updatedAt: now() },
  { id: "item-3", name: "음료", price: 100, stock: 20, isActive: true, createdAt: now(), updatedAt: now() },
  { id: "item-4", name: "제주 키링", price: 150, stock: 15, isActive: true, createdAt: now(), updatedAt: now() },
  { id: "item-5", name: "간식세트", price: 200, stock: 10, isActive: true, createdAt: now(), updatedAt: now() },
];

export const initialMissions: Mission[] = [
  { id: "mission-1", title: "OX 퀴즈 정답", reward: 30, description: "퀴즈를 맞힌 학생에게 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-2", title: "환경 키워드 발표", reward: 50, description: "환경 키워드를 발표하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-3", title: "가사 아이디어 제출", reward: 70, description: "가사 아이디어를 제출하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-4", title: "4음보 가사 완성", reward: 100, description: "4음보 가사를 완성하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-5", title: "콘티 완성", reward: 100, description: "콘티를 완성하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-6", title: "촬영 참여", reward: 100, description: "촬영에 참여하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-7", title: "환경 메시지 우수", reward: 150, description: "우수 환경 메시지에 지급", isActive: true, createdAt: now(), updatedAt: now() },
  { id: "mission-8", title: "최종 발표 참여", reward: 100, description: "최종 발표에 참여하면 지급", isActive: true, createdAt: now(), updatedAt: now() },
];

export function createStudents(): Student[] {
  return studentRoster
    .map((student) => {
      const classmates = studentRoster
        .filter((candidate) => candidate.classNumber === student.classNumber)
        .sort((a, b) => a.studentNumber - b.studentNumber);
      const classIndex = classmates.findIndex((candidate) => candidate.studentNumber === student.studentNumber);

      return {
        id: `student-${student.classNumber}-${student.studentNumber}`,
        ...student,
        groupNumber: Math.floor(classIndex / 6) + 1,
        letterGroup: letterGroups[Math.floor(classIndex / 4)],
        balance: 0,
        totalEarned: 0,
        totalSpent: 0,
        createdAt: now(),
        updatedAt: now(),
      };
    })
    .sort((a, b) => a.classNumber - b.classNumber || a.studentNumber - b.studentNumber);
}

export function createTransactions(students: Student[]): Transaction[] {
  void students;
  return [];
}

export function createInitialState() {
  const students = createStudents();
  return {
    students,
    items: initialItems,
    missions: initialMissions,
    admins: initialAdmins,
    transactions: createTransactions(students),
  };
}
