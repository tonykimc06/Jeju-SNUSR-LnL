"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button, Card, Field, inputClass, Shell } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useApp();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (login(loginId, password)) {
      router.push("/admin/dashboard");
      return;
    }
    setError("아이디 또는 비밀번호를 확인해주세요.");
  }

  return (
    <Shell title="관리자 로그인 🍊">
      <Card className="mx-auto max-w-md">
        <form className="grid gap-4" onSubmit={submit}>
          <Field label="아이디">
            <input className={inputClass} value={loginId} onChange={(event) => setLoginId(event.target.value)} placeholder="예시사용자" />
          </Field>
          <Field label="비밀번호">
            <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="아이디와 동일" />
          </Field>
          {error ? <p className="rounded-lg bg-red-50 p-3 font-bold text-red-700">{error}</p> : null}
          <Button>로그인</Button>
          <p className="text-sm font-bold text-stone-500">아이디와 비밀번호는 같습니다. 예: 예시사용자 / 예시사용자</p>
        </form>
      </Card>
    </Shell>
  );
}
