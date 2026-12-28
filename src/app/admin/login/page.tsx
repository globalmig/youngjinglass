/** 관리자 로그인 — Figma admin-login. 회원가입·비밀번호 찾기는 없고, 최고 관리자가 계정을 만들고 비밀번호를 다시 정합니다. */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/common/Logo";
import { ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { getAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: adminTitle("로그인") };

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect(ADMIN_ROUTES.dashboard);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gray-50 px-5 py-10">
      <main className="flex w-full max-w-120 flex-col gap-8 rounded-2xl bg-white inset-ring inset-ring-gray-200 p-6 md:p-12">
        <div className="flex flex-col gap-6">
          <h1>
            <Logo tone="color" className="h-11" />
          </h1>
          <div className="flex flex-col gap-2">
            <h2 className="text-heading-4">관리자 로그인</h2>
            <p className="tracking-[-0.015em] text-gray-600">홈페이지 관리를 위해 아이디와 비밀번호를 입력해 주세요.</p>
          </div>
        </div>
        <LoginForm />
      </main>
      <p className="text-center text-caption text-gray-600">
        © {new Date().getFullYear()} YOUNGJIN AUTO SAFETY GLASS Co., Ltd. 관리자 전용 페이지입니다.
      </p>
    </div>
  );
}
