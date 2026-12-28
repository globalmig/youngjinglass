"use server";

/** 관리자 계정 추가·수정·삭제, 새 문의 알림 이메일. 최고 관리자만 쓸 수 있습니다. */
import { refresh } from "next/cache";
import { ADMIN_PERMISSIONS } from "@/constants/admin";
import {
  ACCOUNT_MAX,
  NOTIFY_EMAIL_MAX,
  PASSWORD_MIN,
  type AccountErrors,
  type AccountInput,
  type NotifyErrors,
} from "@/lib/admin/account-input";
import { hashPassword } from "@/lib/admin/password";
import { endOtherSessions, requireAdmin } from "@/lib/admin/session";
import { checkText, collect, isEmail, toText } from "@/lib/admin/validate";
import { getDb } from "@/lib/db";
import { NOTIFY_KEY, writeSetting } from "@/lib/site";

const isId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0;

/** 최고 관리자가 한 명도 남지 않게 되는 변경은 DB에서 막습니다(두 사람이 동시에 바꾸는 경우 포함). */
const NOT_LAST_SUPER = "(role <> 'super' OR (SELECT count(*) FROM admins WHERE role = 'super') > 1)";

function checkPassword(password: string, isNew: boolean) {
  if (!password) return isNew ? "비밀번호를 입력해 주세요." : undefined;
  if (password.length < PASSWORD_MIN) return `${PASSWORD_MIN}자 이상 입력해 주세요.`;
  return password.length > ACCOUNT_MAX.password ? `${ACCOUNT_MAX.password}자까지 입력할 수 있습니다.` : undefined;
}

/** id가 null이면 새 계정입니다. 비밀번호를 바꾸면 그 계정으로 로그인한 다른 기기는 모두 로그아웃됩니다. */
export async function saveAccount(id: number | null, input: Partial<AccountInput>): Promise<AccountErrors | null> {
  const admin = await requireAdmin("super");
  if (id !== null && !isId(id)) return { form: "삭제된 계정입니다." };

  const name = toText(input?.name);
  const loginId = toText(input?.loginId).toLowerCase();
  const password = typeof input?.password === "string" ? input.password : "";
  // 자기 권한은 바꿀 수 없으므로 보낸 값과 관계없이 그대로 둡니다.
  const role = id === admin.id ? admin.role : toText(input?.role);
  const requested: unknown[] = Array.isArray(input?.menus) ? input.menus : [];
  const menus =
    role === "staff" ? ADMIN_PERMISSIONS.map(({ value }) => value).filter((value) => requested.includes(value)) : [];

  const db = await getDb();
  const isTaken = async () =>
    Boolean(await db.prepare("SELECT 1 FROM admins WHERE login_id = ? AND id <> ?").bind(loginId, id ?? 0).first());
  const taken = "이미 사용 중인 아이디입니다.";

  const errors = collect<AccountErrors>({
    name: checkText(name, ACCOUNT_MAX.name, "이름을 입력해 주세요."),
    loginId:
      checkText(loginId, ACCOUNT_MAX.loginId, "아이디를 입력해 주세요.") ??
      (/^[a-z0-9_]{4,20}$/.test(loginId) ? undefined : "영문 소문자·숫자·밑줄(_) 4~20자로 입력해 주세요.") ??
      ((await isTaken()) ? taken : undefined),
    password: checkPassword(password, id === null),
    role: role === "super" || role === "staff" ? undefined : "권한을 선택해 주세요.",
    menus: role === "staff" && menus.length === 0 ? "메뉴를 하나 이상 선택해 주세요." : undefined,
  });
  if (errors) return errors;

  const hash = password ? await hashPassword(password) : null;
  if (id === null) {
    const { meta } = await db
      .prepare(
        `INSERT INTO admins (login_id, name, role, menus, password_hash) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (login_id) DO NOTHING`,
      )
      .bind(loginId, name, role, JSON.stringify(menus), hash)
      .run();
    if (!meta.changes) return { loginId: taken };
  } else {
    const { meta } = await db
      .prepare(
        `UPDATE admins SET login_id = ?1, name = ?2, role = ?3, menus = ?4, password_hash = coalesce(?5, password_hash)
         WHERE id = ?6 AND (?3 = 'super' OR ${NOT_LAST_SUPER})`,
      )
      .bind(loginId, name, role, JSON.stringify(menus), hash, id)
      .run();
    if (!meta.changes) return { form: "저장하지 못했습니다. 이미 삭제된 계정이거나 마지막 남은 최고 관리자입니다." };
    if (hash) await endOtherSessions(id);
  }
  refresh();
  return null;
}

/** 계정을 지우고 그 계정의 로그인도 모두 끊습니다. 자기 계정은 지울 수 없습니다. 실패하면 안내 문구를 돌려줍니다. */
export async function deleteAccount(id: number): Promise<string | null> {
  const admin = await requireAdmin("super");
  if (id === admin.id) return "로그인한 계정은 삭제할 수 없습니다.";
  if (isId(id)) {
    const db = await getDb();
    const [, { results }] = await db.batch([
      db.prepare(`DELETE FROM admins WHERE id = ? AND ${NOT_LAST_SUPER}`).bind(id),
      db.prepare("SELECT 1 FROM admins WHERE id = ?").bind(id),
    ]);
    if (results.length > 0) return "마지막 남은 최고 관리자는 삭제할 수 없습니다.";
  }
  refresh();
  return null;
}

export async function saveNotifyEmails(first: string, second: string): Promise<NotifyErrors | null> {
  await requireAdmin("super");
  const [email1, email2] = [toText(first), toText(second)];
  const format = (value: string) => (isEmail(value) ? undefined : "이메일 주소를 확인해 주세요.");
  const errors = collect<NotifyErrors>({
    email1: checkText(email1, NOTIFY_EMAIL_MAX, "이메일을 입력해 주세요.") ?? format(email1),
    email2: email2
      ? (checkText(email2, NOTIFY_EMAIL_MAX, "") ??
        format(email2) ??
        (email2.toLowerCase() === email1.toLowerCase() ? "이메일 1과 다른 주소를 입력해 주세요." : undefined))
      : undefined,
  });
  if (errors) return errors;

  await writeSetting(NOTIFY_KEY, email2 ? [email1, email2] : [email1]);
  refresh();
  return null;
}
