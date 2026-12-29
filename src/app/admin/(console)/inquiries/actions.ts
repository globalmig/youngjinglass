"use server";

/** 문의 상태 저장 · 메모 · 추가 · 삭제. 모두 '문의 · 예약' 권한이 필요합니다. */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/constants/admin";
import { formatLocal } from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { readStatus, type StatusErrors } from "@/lib/admin/status";
import { getDb } from "@/lib/db";
import {
  INQUIRY_STATUSES,
  quoteColumns,
  readInquiry,
  validateInquiry,
  type InquiryErrors,
  type InquiryStatus,
} from "@/lib/inquiry";

const MEMO_MAX = 1000;
const isId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0;

const statusLabel = (status: InquiryStatus) => INQUIRY_STATUSES.find(({ value }) => value === status)?.label ?? status;
const statusText = (status: InquiryStatus, reservedAt: string | null) =>
  status === "reserved" && reservedAt ? `예약 확정 (${formatLocal(reservedAt)})` : statusLabel(status);

const INSERT_LOG = "INSERT INTO inquiry_logs (inquiry_id, kind, author, body)";

export async function updateStatus(id: number, form: FormData): Promise<{ errors?: StatusErrors; message: string }> {
  const admin = await requireAdmin("inquiries");
  const next = readStatus(form);
  if (!next.valid) return { errors: next.errors, message: "" };

  const db = await getDb();
  const before = isId(id)
    ? await db
        .prepare("SELECT status, reserved_at AS reservedAt FROM inquiries WHERE id = ?")
        .bind(id)
        .first<{ status: InquiryStatus; reservedAt: string | null }>()
    : null;
  if (!before) return { message: "삭제된 문의입니다." };

  // 시공 완료 후에도 언제 작업했는지 볼 수 있게 일정은 남깁니다.
  const reservedAt = next.status === "done" ? before.reservedAt : next.reservedAt;
  if (before.status === next.status && before.reservedAt === reservedAt) return { message: "변경된 내용이 없습니다." };

  let body = `상태 변경: ${statusLabel(before.status)} → ${statusLabel(next.status)}`;
  if (next.status === "reserved") {
    body = before.status === "reserved" ? `일정 변경: ${statusText("reserved", reservedAt)}` : statusText("reserved", reservedAt);
  }
  await db.batch([
    db.prepare("UPDATE inquiries SET status = ?, reserved_at = ? WHERE id = ?").bind(next.status, reservedAt, id),
    db.prepare(`${INSERT_LOG} VALUES (?, 'event', ?, ?)`).bind(id, admin.name, body),
  ]);
  refresh();
  return { message: "저장했습니다." };
}

export async function addMemo(id: number, text: string): Promise<{ error?: string }> {
  const admin = await requireAdmin("inquiries");
  const body = typeof text === "string" ? text.trim() : "";
  if (!body) return { error: "메모를 입력해 주세요." };
  if (body.length > MEMO_MAX) return { error: `${MEMO_MAX}자까지 입력할 수 있습니다.` };

  const db = await getDb();
  // 다른 관리자가 그사이 지운 문의에는 저장하지 않습니다.
  const { meta } = await db
    .prepare(`${INSERT_LOG} SELECT id, 'memo', ?, ? FROM inquiries WHERE id = ?`)
    .bind(admin.name, body, isId(id) ? id : 0)
    .run();
  if (!meta.changes) return { error: "삭제된 문의입니다." };
  refresh();
  return {};
}

export async function createInquiry(form: FormData, query: string): Promise<{ errors: InquiryErrors & StatusErrors }> {
  const admin = await requireAdmin("inquiries");
  const values = readInquiry(form);
  const { status, reservedAt, errors: statusErrors } = readStatus(form);
  const errors = { ...validateInquiry(values, { byAdmin: true }), ...statusErrors };
  if (Object.keys(errors).length > 0) return { errors };

  const db = await getDb();
  const added = status === "received" ? "문의 추가" : `문의 추가 · ${statusText(status, reservedAt)}`;
  // batch는 한 번에 처리되므로 last_insert_rowid()는 방금 추가한 문의 번호입니다.
  // email: 더 이상 받지 않지만 열이 NOT NULL이라 빈 값을 넣습니다.
  const [inserted] = await db.batch<{ id: number }>([
    db
      .prepare(
        `INSERT INTO inquiries (type, name, phone, email, car, plate, vin, parts, method, region, message, status, reserved_at)
         VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .bind(
        values.type,
        values.name,
        values.phone,
        ...quoteColumns(values),
        values.message,
        status,
        reservedAt,
      ),
    db.prepare(`${INSERT_LOG} VALUES (last_insert_rowid(), 'event', ?, ?)`).bind(admin.name, added),
  ]);
  refresh();
  redirect(`${ADMIN_ROUTES.inquiries}/${inserted.results[0].id}${query ? `?${query}` : ""}`);
}

/** 문의와 메모·처리 이력을 완전히 지웁니다. */
async function remove(ids: number[]) {
  await requireAdmin("inquiries");
  const targets = Array.isArray(ids) ? ids.filter(isId).slice(0, 50) : [];
  if (targets.length === 0) return;
  const db = await getDb();
  await db
    .prepare(`DELETE FROM inquiries WHERE id IN (${targets.map(() => "?").join(", ")})`)
    .bind(...targets)
    .run();
  refresh();
}

export async function deleteInquiries(ids: number[]) {
  await remove(ids);
}

/** 상세 화면에서 삭제하고 보던 목록으로 돌아갑니다. */
export async function deleteInquiry(id: number, query: string) {
  await remove([id]);
  redirect(`${ADMIN_ROUTES.inquiries}${query ? `?${query}` : ""}`);
}
