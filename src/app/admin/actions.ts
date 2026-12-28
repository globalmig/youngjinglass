"use server";

/** 관리자 로그인·로그아웃. 10분 안에 같은 아이디로 5번(같은 IP에서 20번) 넘게 시도하면 제한합니다. */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/constants/admin";
import { verifyPassword } from "@/lib/admin/password";
import { createSession, deleteSession } from "@/lib/admin/session";
import { getDb } from "@/lib/db";

const LOCK_MINUTES = 10;
const MAX_PER_ID = 5;
const MAX_PER_IP = 20;

export interface LoginState {
  loginId: string;
  errors: { loginId?: string; password?: string };
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  const loginId = read("loginId").trim().toLowerCase().slice(0, 50);
  const password = read("password").slice(0, 200);
  if (!loginId || !password) {
    return {
      loginId,
      errors: {
        loginId: loginId ? undefined : "아이디를 입력해 주세요.",
        password: password ? undefined : "비밀번호를 입력해 주세요.",
      },
    };
  }

  const db = await getDb();
  const ip = (await headers()).get("cf-connecting-ip") ?? "local";
  const idKey = `id:${ip}:${loginId}`;
  const now = new Date();
  const resetAt = new Date(now.getTime() + LOCK_MINUTES * 60 * 1000).toISOString();
  // 동시에 여러 번 시도해도 제한을 넘지 못하도록, 비밀번호를 확인하기 전에 횟수부터 올립니다.
  const count = db.prepare(
    `INSERT INTO admin_login_attempts (key, count, reset_at) VALUES (?, 1, ?)
     ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count`,
  );
  const [, byId, byIp] = await db.batch<{ count: number }>([
    db.prepare("DELETE FROM admin_login_attempts WHERE reset_at <= ?").bind(now.toISOString()),
    count.bind(idKey, resetAt),
    count.bind(`ip:${ip}`, resetAt),
  ]);
  if (byId.results[0].count > MAX_PER_ID || byIp.results[0].count > MAX_PER_IP) {
    return {
      loginId,
      errors: { password: `로그인 시도가 많아 잠시 제한되었습니다. ${LOCK_MINUTES}분 뒤에 다시 시도해 주세요.` },
    };
  }

  const admin = await db
    .prepare("SELECT id, password_hash AS hash FROM admins WHERE login_id = ?")
    .bind(loginId)
    .first<{ id: number; hash: string }>();
  if (!(await verifyPassword(password, admin?.hash)) || !admin) {
    return { loginId, errors: { password: "아이디 또는 비밀번호가 올바르지 않습니다." } };
  }

  await db.prepare("DELETE FROM admin_login_attempts WHERE key = ?").bind(idKey).run();
  await createSession(admin.id);
  redirect(ADMIN_ROUTES.dashboard);
}

export async function logout() {
  await deleteSession();
  redirect(ADMIN_ROUTES.login);
}
