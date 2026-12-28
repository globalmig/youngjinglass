/**
 * 관리자 로그인 상태와 권한 확인. 서버에서만 씁니다.
 *   const admin = await requireAdmin("posts");   // 관리자 페이지·서버 액션의 첫 줄
 * 레이아웃은 페이지를 옮길 때 다시 실행되지 않으므로 페이지와 서버 액션마다 직접 확인합니다.
 */
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES, type ADMIN_ROLES, type AdminAccess, type AdminPermission } from "@/constants/admin";
import { getDb } from "@/lib/db";

const COOKIE = "yj_admin";
const SESSION_HOURS = 12;

export interface Admin {
  id: number;
  loginId: string;
  name: string;
  role: (typeof ADMIN_ROLES)[number]["value"];
  menus: AdminPermission[];
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/admin",
} as const;

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

async function hashToken(token: string) {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
}

/** 로그인 상태를 저장하고 쿠키를 보냅니다. 기한이 지난 로그인은 함께 지웁니다. */
export async function createSession(adminId: number) {
  const db = await getDb();
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_HOURS * 60 * 60 * 1000);
  await db.batch([
    db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").bind(now.toISOString()),
    db
      .prepare("INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)")
      .bind(await hashToken(token), adminId, expires.toISOString()),
    db.prepare("UPDATE admins SET last_login_at = ? WHERE id = ?").bind(now.toISOString(), adminId),
  ]);
  (await cookies()).set(COOKIE, token, { ...cookieOptions, expires });
}

export async function deleteSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(await hashToken(token)).run();
  }
  store.delete({ name: COOKIE, path: cookieOptions.path });
}

/** 이 계정의 로그인을 모두 끊습니다. 지금 쓰고 있는 로그인은 남깁니다. */
export async function endOtherSessions(adminId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  const db = await getDb();
  await db
    .prepare("DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash <> ?")
    .bind(adminId, await hashToken(token))
    .run();
}

/** 로그인한 관리자. 아니면 null. 같은 요청 안에서는 한 번만 조회합니다. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT a.id, a.login_id AS loginId, a.name, a.role, a.menus
       FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .bind(await hashToken(token), new Date().toISOString())
    .first<Omit<Admin, "menus"> & { menus: string }>();
  return row && { ...row, menus: JSON.parse(row.menus) as AdminPermission[] };
});

export const canAccess = (admin: Admin, access: AdminAccess) =>
  admin.role === "super" || (access !== "super" && admin.menus.includes(access));

/** 로그인하지 않았으면 로그인 화면으로, 권한이 없으면 관리자 첫 화면으로 보냅니다. */
export async function requireAdmin(access?: AdminAccess) {
  const admin = await getAdmin();
  if (!admin) redirect(ADMIN_ROUTES.login);
  if (access && !canAccess(admin, access)) redirect(ADMIN_ROUTES.dashboard);
  return admin;
}
