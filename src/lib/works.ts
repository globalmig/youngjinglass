/**
 * 작업 사례 조회 (Cloudflare D1, 바인딩 DB). 서버 컴포넌트에서만 씁니다.
 * 목록·이전/다음 글은 같은 조건(브랜드·검색어)과 순서(작성일 → id 최신순)를 씁니다.
 */
import { cache } from "react";
import { ROUTES } from "@/constants/routes";
import { OTHER_BRAND, WORK_BRANDS } from "@/constants/works";
import { getDb, likePattern, readPage, readParam, type SearchParams } from "@/lib/db";
import type { RichTextDoc } from "@/types/rich-text";

export const WORKS_PER_PAGE = 12;

export interface WorkSummary {
  id: number;
  brand: string;
  title: string;
  cover: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface Work extends WorkSummary {
  body: RichTextDoc;
}

export type WorkLink = Pick<WorkSummary, "id" | "title" | "date">;

export interface WorkFilter {
  brand: string;
  q: string;
  page: number;
}

/** 주소의 ?brand=&q=&page= 읽기. 잘못된 값은 기본값으로 바꿉니다. */
export function parseWorkFilter(params: SearchParams): WorkFilter {
  const brand = readParam(params, "brand");
  return {
    brand: brand === OTHER_BRAND.value || (WORK_BRANDS as readonly string[]).includes(brand) ? brand : "",
    q: readParam(params, "q").slice(0, 50),
    page: readPage(params),
  };
}

/** 목록 상태를 유지하는 주소. id를 주면 상세 주소입니다. */
export function workHref({ brand, q, page }: WorkFilter, id?: number) {
  const params = new URLSearchParams();
  if (brand) params.set("brand", brand);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `${ROUTES.works}${id === undefined ? "" : `/${id}`}${query && `?${query}`}`;
}

/** 브랜드·검색어 조건 (관리자 목록도 함께 씁니다) */
export function whereOf({ brand, q }: WorkFilter) {
  const conditions: string[] = [];
  const binds: (string | number)[] = [];
  if (brand === OTHER_BRAND.value) {
    conditions.push(`brand NOT IN (${WORK_BRANDS.map(() => "?").join(", ")})`);
    binds.push(...WORK_BRANDS);
  } else if (brand) {
    conditions.push("brand = ?");
    binds.push(brand);
  }
  const pattern = likePattern(q);
  if (pattern) {
    conditions.push("replace(replace(brand || title, ' ', ''), '-', '') LIKE ? ESCAPE '\\'");
    binds.push(pattern);
  }
  return { conditions, binds };
}

export const toWhere = (conditions: string[]) => (conditions.length ? `WHERE ${conditions.join(" AND ")}` : "");

export async function getWorks(filter: WorkFilter) {
  const db = await getDb();
  const { conditions, binds } = whereOf(filter);
  const where = toWhere(conditions);

  const total =
    (await db
      .prepare(`SELECT count(*) AS total FROM works ${where}`)
      .bind(...binds)
      .first<number>("total")) ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / WORKS_PER_PAGE));
  const page = Math.min(filter.page, totalPages);

  const { results } = await db
    .prepare(
      `SELECT id, brand, title, cover, published_at AS date FROM works ${where}
       ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .bind(...binds, WORKS_PER_PAGE, (page - 1) * WORKS_PER_PAGE)
    .all<WorkSummary>();

  return { works: results, total, totalPages, page };
}

/** 최신 글 (메인 화면) */
export async function getLatestWorks(limit: number) {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, brand, title, cover, published_at AS date FROM works ORDER BY published_at DESC, id DESC LIMIT ?")
    .bind(limit)
    .all<WorkSummary>();
  return results;
}

/** 같은 요청 안에서는 한 번만 조회합니다(메타데이터·본문 공용). */
export const getWork = cache(async (id: number): Promise<Work | null> => {
  const db = await getDb();
  const row = await db
    .prepare("SELECT id, brand, title, cover, body, published_at AS date FROM works WHERE id = ?")
    .bind(id)
    .first<WorkSummary & { body: string }>();
  return row && { ...row, body: JSON.parse(row.body) as RichTextDoc };
});

/** 다음 글(더 최신)·이전 글. 없으면 null입니다. */
export async function getAdjacentWorks(work: WorkSummary, filter: WorkFilter) {
  const db = await getDb();
  const { conditions, binds } = whereOf(filter);
  const find = (operator: ">" | "<", direction: "ASC" | "DESC") =>
    db
      .prepare(
        `SELECT id, title, published_at AS date FROM works
         ${toWhere([...conditions, `(published_at, id) ${operator} (?, ?)`])}
         ORDER BY published_at ${direction}, id ${direction} LIMIT 1`,
      )
      .bind(...binds, work.date, work.id)
      .first<WorkLink>();

  const [next, prev] = await Promise.all([find(">", "ASC"), find("<", "DESC")]);
  return { next, prev };
}

export interface WorkNotice {
  title: string;
  body: string;
}

/** 모든 상세 하단의 공통 문구 (관리자 '공통 문구 수정') */
export async function getWorkNotice(): Promise<WorkNotice | null> {
  const db = await getDb();
  const value = await db.prepare("SELECT value FROM settings WHERE key = 'work_notice'").first<string>("value");
  return value ? (JSON.parse(value) as WorkNotice) : null;
}
