/** 관리자용 게시물 목록 조회 (작업 사례 · 공지사항). 작성일 최신순입니다. */
import { ADMIN_ROUTES } from "@/constants/admin";
import { OTHER_BRAND } from "@/constants/works";
import { getDb, likePattern, readPage, readParam, type SearchParams } from "@/lib/db";
import { GLASS_PARTS } from "@/lib/inquiry";
import { parseWorkFilter, toWhere, whereOf, type WorkFilter } from "@/lib/works";

export const POSTS_PER_PAGE = 10;

function toQuery(values: Record<string, string | number>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value && !(key === "page" && Number(value) <= 1)) params.set(key, String(value));
  }
  return params.toString();
}
const toHref = (base: string, query: string, target?: number | "new") =>
  `${base}${target ? `/${target}` : ""}${query ? `?${query}` : ""}`;

/** 조건에 맞는 글 수와 현재 페이지. 범위를 넘은 페이지는 마지막 페이지로 맞춥니다. */
async function paginate(table: "works" | "notices", where: string, binds: (string | number)[], requested: number) {
  const db = await getDb();
  const total =
    (await db
      .prepare(`SELECT count(*) AS total FROM ${table} ${where}`)
      .bind(...binds)
      .first<number>("total")) ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
  const page = Math.min(requested, totalPages);
  return { total, totalPages, page, offset: (page - 1) * POSTS_PER_PAGE };
}

export interface AdminWorkFilter extends WorkFilter {
  part: string;
}

export function parseAdminWorkFilter(params: SearchParams): AdminWorkFilter {
  const part = readParam(params, "part");
  return { ...parseWorkFilter(params), part: (GLASS_PARTS as readonly string[]).includes(part) ? part : "" };
}

export const worksQuery = ({ brand, part, q, page }: AdminWorkFilter) => toQuery({ brand, part, q, page });
export const worksHref = (filter: AdminWorkFilter, target?: number | "new") =>
  toHref(ADMIN_ROUTES.posts, worksQuery(filter), target);

export async function getAdminWorks(filter: AdminWorkFilter) {
  const { conditions, binds } = whereOf(filter);
  if (filter.part) {
    conditions.push("instr(parts, ?)");
    binds.push(JSON.stringify(filter.part));
  }
  const where = toWhere(conditions);
  const paging = await paginate("works", where, binds, filter.page);
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, brand, title, cover, parts, published_at AS date FROM works ${where}
       ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .bind(...binds, POSTS_PER_PAGE, paging.offset)
    .all<{ id: number; brand: string; title: string; cover: string; parts: string; date: string }>();
  return { ...paging, works: results.map((row) => ({ ...row, parts: JSON.parse(row.parts) as string[] })) };
}

export async function getWorkParts(id: number) {
  const db = await getDb();
  const parts = await db.prepare("SELECT parts FROM works WHERE id = ?").bind(id).first<string>("parts");
  return parts ? (JSON.parse(parts) as string[]) : [];
}

/** '기타'로 묶이는 브랜드 가운데 이미 쓴 이름. 같은 브랜드를 다르게 적지 않도록 입력할 때 제안합니다. */
export async function getOtherBrands() {
  const db = await getDb();
  const { conditions, binds } = whereOf({ brand: OTHER_BRAND.value, q: "", page: 1 });
  const { results } = await db
    .prepare(`SELECT DISTINCT brand FROM works ${toWhere(conditions)} ORDER BY brand`)
    .bind(...binds)
    .all<{ brand: string }>();
  return results.map(({ brand }) => brand);
}

export interface AdminNoticeFilter {
  q: string;
  page: number;
}

export const parseAdminNoticeFilter = (params: SearchParams): AdminNoticeFilter => ({
  q: readParam(params, "q").slice(0, 50),
  page: readPage(params),
});
export const noticesQuery = ({ q, page }: AdminNoticeFilter) => toQuery({ q, page });
export const noticesHref = (filter: AdminNoticeFilter, target?: number | "new") =>
  toHref(ADMIN_ROUTES.notices, noticesQuery(filter), target);

export async function getAdminNotices({ q, page }: AdminNoticeFilter) {
  const pattern = likePattern(q);
  const where = pattern ? "WHERE replace(replace(title, ' ', ''), '-', '') LIKE ? ESCAPE '\\'" : "";
  const binds = pattern ? [pattern] : [];
  const paging = await paginate("notices", where, binds, page);
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, title, pinned, published_at AS date FROM notices ${where}
       ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .bind(...binds, POSTS_PER_PAGE, paging.offset)
    .all<{ id: number; title: string; pinned: number; date: string }>();
  return { ...paging, notices: results };
}
