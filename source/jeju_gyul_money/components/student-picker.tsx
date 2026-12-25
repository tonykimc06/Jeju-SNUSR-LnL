"use client";

import { useMemo, useState } from "react";
import { Field, inputClass } from "@/components/ui";
import { Student } from "@/lib/types";

export function StudentPicker({
  students,
  classNumber,
  groupNumber,
  studentId,
  onClass,
  onGroup,
  onStudent,
}: {
  students: Student[];
  classNumber: number | "all";
  groupNumber: number | "all";
  studentId: string;
  onClass: (value: number | "all") => void;
  onGroup: (value: number | "all") => void;
  onStudent: (value: string) => void;
}) {
  const [letterGroup, setLetterGroup] = useState<string | "all">("all");
  const classes = useMemo(
    () => Array.from(new Set(students.map((student) => student.classNumber))).sort((a, b) => a - b),
    [students],
  );
  const groups = useMemo(
    () =>
      Array.from(
        new Set(
          students
            .filter((student) => classNumber === "all" || student.classNumber === classNumber)
            .map((student) => student.groupNumber),
        ),
      ).sort((a, b) => a - b),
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
    <div className="grid gap-3 sm:grid-cols-4">
      <Field label="반">
        <select className={inputClass} value={classNumber} onChange={(event) => onClass(event.target.value === "all" ? "all" : Number(event.target.value))}>
          <option value="all">전체</option>
          {classes.map((item) => <option key={item} value={item}>{item}반</option>)}
        </select>
      </Field>
      <Field label="조">
        <select className={inputClass} value={groupNumber} onChange={(event) => onGroup(event.target.value === "all" ? "all" : Number(event.target.value))}>
          <option value="all">전체</option>
          {groups.map((item) => <option key={item} value={item}>{item}조</option>)}
        </select>
      </Field>
      <Field label="A-F조">
        <select className={inputClass} value={letterGroup} onChange={(event) => setLetterGroup(event.target.value)}>
          <option value="all">전체</option>
          {letterGroups.map((item) => <option key={item} value={item}>{item}조</option>)}
        </select>
      </Field>
      <Field label="학생">
        <select className={inputClass} value={studentId} onChange={(event) => onStudent(event.target.value)}>
          <option value="">학생 선택</option>
          {filtered.map((student) => (
            <option key={student.id} value={student.id}>{student.studentNumber}번 {student.name} ({student.groupNumber}조 / {student.letterGroup ?? "-"}조)</option>
          ))}
        </select>
      </Field>
    </div>
  );
}
