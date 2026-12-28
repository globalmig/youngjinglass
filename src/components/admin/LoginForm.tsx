"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";

const INITIAL: LoginState = { loginId: "", errors: {} };

export function LoginForm() {
  const [{ loginId, errors }, action, pending] = useActionState(login, INITIAL);

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <Field
        id="loginId"
        label="아이디"
        placeholder="아이디를 입력하세요"
        error={errors.loginId}
        defaultValue={loginId}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
      />
      <Field
        id="password"
        label="비밀번호"
        type="password"
        placeholder="비밀번호를 입력하세요"
        error={errors.password}
        autoComplete="current-password"
      />
      {/* 로그인 결과를 스크린리더에 알립니다. */}
      <p role="alert" className="sr-only">
        {!pending && (errors.loginId ?? errors.password)}
      </p>
      <Button type="submit" variant="dark" icon={null} disabled={pending} className="mt-4 w-full disabled:opacity-60">
        {pending ? "로그인 중" : "로그인"}
      </Button>
    </form>
  );
}
