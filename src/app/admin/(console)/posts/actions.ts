"use server";

/** 게시물(작업 사례 · 공지사항 · FAQ) 저장과 삭제. 모두 '게시물' 권한이 필요하며 저장하면 홈페이지에 바로 반영됩니다. */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/constants/admin";
import { FAQ_CATEGORIES } from "@/constants/faq";
import { isDate } from "@/lib/admin/date";
import { removeUnusedPhotos } from "@/lib/admin/media";
import {
  POST_MAX,
  type FaqErrors,
  type FaqInput,
  type NoticeErrors,
  type NoticeInput,
  type WorkErrors,
  type WorkInput,
  type WorkNoticeErrors,
} from "@/lib/admin/post-input";
import { cleanDoc, isMediaSrc, photosOf } from "@/lib/admin/rich-text";
import { requireAdmin } from "@/lib/admin/session";
import { checkText, collect, toText } from "@/lib/admin/validate";
import { getDb } from "@/lib/db";
import { GLASS_PARTS } from "@/lib/inquiry";
import { writeSetting } from "@/lib/site";
import type { RichTextDoc } from "@/types/rich-text";

const DELETED = "이미 삭제된 글입니다. 목록에서 다시 확인해 주세요.";
const isId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0;
const toIds = (ids: unknown) => (Array.isArray(ids) ? ids.filter(isId).slice(0, 50) : []);
const marks = (ids: number[]) => ids.map(() => "?").join(", ");

const photosIn = (rows: { body: string; cover?: string }[]) =>
  rows.flatMap(({ body, cover }) => [...photosOf(JSON.parse(body) as RichTextDoc), ...(cover ? [cover] : [])]);

/** id가 null이면 새 글. 저장하면 보던 목록(query)으로 돌아갑니다. */
export async function saveWork(id: number | null, input: WorkInput, query: string): Promise<WorkErrors> {
  await requireAdmin("posts");
  const title = toText(input.title);
  const brand = toText(input.brand).toUpperCase();
  const parts = GLASS_PARTS.filter((part) => Array.isArray(input.parts) && input.parts.includes(part));
  const body = cleanDoc(input.body);
  const cover = isMediaSrc(input.cover) ? input.cover : photosOf(body)[0];
  const errors = collect<WorkErrors>({
    title: checkText(title, POST_MAX.title, "제목을 입력해 주세요."),
    brand: checkText(brand, POST_MAX.brand, "브랜드를 선택해 주세요."),
    parts: parts.length > 0 ? undefined : "교환 부위를 선택해 주세요.",
    date: isDate(input.date) ? undefined : "작성일을 선택해 주세요.",
    body: body.content.length > 0 ? undefined : "본문을 입력해 주세요.",
    cover: cover ? undefined : "본문에 사진을 넣거나 대표 사진을 올려 주세요.",
  });
  if (errors) return errors;

  const db = await getDb();
  const values = [brand, title, cover, JSON.stringify(body), JSON.stringify(parts), input.date];
  if (id === null) {
    await db
      .prepare("INSERT INTO works (brand, title, cover, body, parts, published_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(...values)
      .run();
  } else {
    const before = isId(id)
      ? await db.prepare("SELECT body, cover FROM works WHERE id = ?").bind(id).first<{ body: string; cover: string }>()
      : null;
    if (!before) return { form: DELETED };
    await db
      .prepare("UPDATE works SET brand = ?, title = ?, cover = ?, body = ?, parts = ?, published_at = ? WHERE id = ?")
      .bind(...values, id)
      .run();
    await removeUnusedPhotos(photosIn([before]));
  }
  refresh();
  redirect(`${ADMIN_ROUTES.posts}${query ? `?${query}` : ""}`);
}

export async function saveNotice(id: number | null, input: NoticeInput, query: string): Promise<NoticeErrors> {
  await requireAdmin("posts");
  const title = toText(input.title);
  const body = cleanDoc(input.body);
  const errors = collect<NoticeErrors>({
    title: checkText(title, POST_MAX.title, "제목을 입력해 주세요."),
    date: isDate(input.date) ? undefined : "작성일을 선택해 주세요.",
    body: body.content.length > 0 ? undefined : "본문을 입력해 주세요.",
  });
  if (errors) return errors;

  const db = await getDb();
  const values = [title, JSON.stringify(body), input.pinned === true ? 1 : 0, input.date];
  if (id === null) {
    await db
      .prepare("INSERT INTO notices (title, body, pinned, published_at) VALUES (?, ?, ?, ?)")
      .bind(...values)
      .run();
  } else {
    const before = isId(id)
      ? await db.prepare("SELECT body FROM notices WHERE id = ?").bind(id).first<{ body: string }>()
      : null;
    if (!before) return { form: DELETED };
    await db
      .prepare("UPDATE notices SET title = ?, body = ?, pinned = ?, published_at = ? WHERE id = ?")
      .bind(...values, id)
      .run();
    await removeUnusedPhotos(photosIn([before]));
  }
  refresh();
  redirect(`${ADMIN_ROUTES.notices}${query ? `?${query}` : ""}`);
}

/** 글과 함께, 다른 곳에서 쓰지 않는 사진도 지웁니다. */
async function deletePosts(table: "works" | "notices", ids: unknown) {
  await requireAdmin("posts");
  const targets = toIds(ids);
  if (targets.length === 0) return;
  const db = await getDb();
  const { results } = await db
    .prepare(`DELETE FROM ${table} WHERE id IN (${marks(targets)}) RETURNING *`)
    .bind(...targets)
    .all<{ body: string; cover?: string }>();
  await removeUnusedPhotos(photosIn(results));
  refresh();
}

export async function deleteWorks(ids: number[]) {
  await deletePosts("works", ids);
}
export async function deleteNotices(ids: number[]) {
  await deletePosts("notices", ids);
}

/** 모든 작업 사례 아래에 붙는 공통 문구 */
export async function saveWorkNotice(input: { title: string; body: string }): Promise<WorkNoticeErrors | null> {
  await requireAdmin("posts");
  const title = toText(input.title);
  const body = toText(input.body);
  const errors = collect<WorkNoticeErrors>({
    title: checkText(title, POST_MAX.title, "제목을 입력해 주세요."),
    body: checkText(body, POST_MAX.noticeBody, "내용을 입력해 주세요."),
  });
  if (errors) return errors;
  await writeSetting("work_notice", { title, body });
  refresh();
  return null;
}

/** 새 질문은 맨 아래에 추가합니다. */
export async function saveFaq(id: number | null, input: FaqInput): Promise<FaqErrors | null> {
  await requireAdmin("posts");
  const question = toText(input.question);
  const answer = toText(input.answer);
  const errors = collect<FaqErrors>({
    category: (FAQ_CATEGORIES as readonly string[]).includes(input.category) ? undefined : "분류를 선택해 주세요.",
    question: checkText(question, POST_MAX.question, "질문을 입력해 주세요."),
    answer: checkText(answer, POST_MAX.answer, "답변을 입력해 주세요."),
  });
  if (errors) return errors;

  const db = await getDb();
  if (id === null) {
    await db
      .prepare(
        `INSERT INTO faqs (category, question, answer, sort_order)
         SELECT ?, ?, ?, coalesce(max(sort_order), 0) + 1 FROM faqs`,
      )
      .bind(input.category, question, answer)
      .run();
  } else {
    const { meta } = await db
      .prepare("UPDATE faqs SET category = ?, question = ?, answer = ? WHERE id = ?")
      .bind(input.category, question, answer, isId(id) ? id : 0)
      .run();
    if (!meta.changes) return { form: DELETED };
  }
  refresh();
  return null;
}

export async function deleteFaqs(ids: number[]) {
  await requireAdmin("posts");
  const targets = toIds(ids);
  if (targets.length === 0) return;
  const db = await getDb();
  await db
    .prepare(`DELETE FROM faqs WHERE id IN (${marks(targets)})`)
    .bind(...targets)
    .run();
  refresh();
}

/** 화면에 놓인 순서대로 저장합니다. 그사이 질문이 추가·삭제되었으면 저장하지 않고 false를 돌려줍니다. */
export async function reorderFaqs(ids: number[]) {
  await requireAdmin("posts");
  if (!Array.isArray(ids) || !ids.every(isId)) return false;
  const db = await getDb();
  const { results } = await db.prepare("SELECT id FROM faqs").all<{ id: number }>();
  const next = new Set(ids);
  if (next.size !== ids.length || results.length !== ids.length || !results.every(({ id }) => next.has(id))) return false;
  const update = db.prepare("UPDATE faqs SET sort_order = ? WHERE id = ?");
  if (ids.length > 0) await db.batch(ids.map((id, i) => update.bind(i + 1, id)));
  return true;
}
