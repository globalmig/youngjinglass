/** 공지사항 조회 (Cloudflare D1). 서버 컴포넌트에서만 씁니다. 순서: 상단 고정 → 작성일 최신순 */
import { ROUTES } from "@/constants/routes";
import { getDb, likePattern } from "@/lib/db";
import type { RichTextDoc } from "@/types/rich-text";

export const NOTICES_PER_PAGE = 10;

export interface Notice {
  id: number;
  title: string;
  body: RichTextDoc;
  /** 목록 상단 고정 */
  pinned: boolean;
  /** YYYY-MM-DD */
  date: string;
}

type NoticeRow = Omit<Notice, "body" | "pinned"> & { body: string; pinned: number };

const COLUMNS = "id, title, body, pinned, published_at AS date";
const toNotice = (row: NoticeRow): Notice => ({
  ...row,
  body: JSON.parse(row.body) as RichTextDoc,
  pinned: row.pinned === 1,
});

/** 목록 상태를 유지하는 주소. id를 주면 그 공지 창이 열린 주소입니다. */
export function noticeHref({ q, page }: { q: string; page: number }, id?: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  if (id !== undefined) params.set("id", String(id));
  const query = params.toString();
  return `${ROUTES.support.notice}${query && `?${query}`}`;
}

export async function getNotices(q: string, requestedPage: number) {
  const db = await getDb();
  const pattern = likePattern(q);
  const where = pattern ? "WHERE replace(replace(title, ' ', ''), '-', '') LIKE ? ESCAPE '\\'" : "";
  const binds = pattern ? [pattern] : [];

  const total =
    (await db
      .prepare(`SELECT count(*) AS total FROM notices ${where}`)
      .bind(...binds)
      .first<number>("total")) ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / NOTICES_PER_PAGE));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * NOTICES_PER_PAGE;

  const { results } = await db
    .prepare(
      `SELECT ${COLUMNS} FROM notices ${where}
       ORDER BY pinned DESC, published_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .bind(...binds, NOTICES_PER_PAGE, offset)
    .all<NoticeRow>();

  return { notices: results.map(toNotice), total, totalPages, page, offset };
}

export async function getNotice(id: number) {
  const db = await getDb();
  const row = await db.prepare(`SELECT ${COLUMNS} FROM notices WHERE id = ?`).bind(id).first<NoticeRow>();
  return row && toNotice(row);
}
