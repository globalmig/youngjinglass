/** 관리자 계정 목록. requireAdmin("super")를 거친 곳에서만 씁니다. */
import type { AdminPermission } from "@/constants/admin";
import { toKoreanDateTime } from "@/lib/admin/inquiries";
import type { Admin } from "@/lib/admin/session";
import { getDb } from "@/lib/db";

export interface Account extends Admin {
  /** 한국 시간 YYYY.MM.DD HH:MM. 로그인한 적이 없으면 '-' */
  lastLogin: string;
}

/** 최고 관리자 먼저, 그다음 만든 순서 */
export async function getAccounts(): Promise<Account[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, login_id AS loginId, name, role, menus, last_login_at AS lastLoginAt
       FROM admins ORDER BY role = 'super' DESC, id`,
    )
    .all<Omit<Admin, "menus"> & { menus: string; lastLoginAt: string | null }>();
  return results.map(({ lastLoginAt, menus, ...account }) => ({
    ...account,
    menus: JSON.parse(menus) as AdminPermission[],
    lastLogin: lastLoginAt ? toKoreanDateTime(lastLoginAt) : "-",
  }));
}
