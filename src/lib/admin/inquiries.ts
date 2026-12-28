/** 관리자용 문의 조회 (Cloudflare D1). 개인정보가 있으므로 requireAdmin("inquiries")를 거친 곳에서만 씁니다. */
import { ADMIN_ROUTES } from "@/constants/admin";
import { getDb, likePattern, readPage, readParam, type SearchParams } from "@/lib/db";
import { INQUIRY_STATUSES, INQUIRY_TYPES, type InquiryStatus, type InquiryType } from "@/lib/inquiry";

export interface InquirySummary {
  id: number;
  type: InquiryType;
  name: string;
  phone: string;
  car: string | null;
  parts: string[];
  method: string | null;
  region: string | null;
  status: InquiryStatus;
  /** 확정 일정. 한국 시간 YYYY-MM-DDTHH:MM */
  reservedAt: string | null;
  /** 접수 시각(UTC) */
  createdAt: string;
}

const COLUMNS = "id, type, name, phone, car, parts, method, region, status, reserved_at AS reservedAt, created_at AS createdAt";

type InquiryRow = Omit<InquirySummary, "parts"> & { parts: string | null };
const toSummary = (row: InquiryRow): InquirySummary => ({
  ...row,
  parts: row.parts ? (JSON.parse(row.parts) as string[]) : [],
});

const KST_OFFSET = 9 * 60 * 60 * 1000;
/** 한국 날짜 YYYY-MM-DD */
export const toKoreanDate = (date: Date | string) => new Date(new Date(date).getTime() + KST_OFFSET).toISOString().slice(0, 10);

/** 한국 시간 YYYY.MM.DD HH:MM */
export const toKoreanDateTime = (date: string) =>
  formatLocal(new Date(new Date(date).getTime() + KST_OFFSET).toISOString().slice(0, 16));

/** 확정 일정 YYYY-MM-DDTHH:MM → YYYY.MM.DD HH:MM */
export const formatLocal = (value: string) => value.replaceAll("-", ".").replace("T", " ");

export const typeLabel = ({ type }: { type: InquiryType }) => INQUIRY_TYPES.find(({ value }) => value === type)?.label ?? "-";

const METHOD_LABEL: Record<string, string> = { visit: "내방", mobile: "출장" };
export const methodLabel = ({ method }: { method: string | null }) => (method && METHOD_LABEL[method]) || "-";

/** 교환 부위. 여러 개면 짧게: 전면 · 측면 */
const partsLabel = (parts: string[]) =>
  parts.length > 1 ? parts.map((part) => part.replace(" 유리", "")).join(" · ") : (parts[0] ?? "-");

/** 차종 · 교환 부위. 없으면 '-' */
export const carLabel = ({ car, parts }: InquirySummary) => [car, parts.join(", ")].filter(Boolean).join(" · ") || "-";

/** 가운데 자리를 가린 번호: 010-****-9012 */
export const maskPhone = (phone: string) => phone.replace(/^(\d+)-\d+-(\d+)$/, "$1-****-$2");

export interface InquiryFilter {
  status?: InquiryStatus;
  type?: InquiryType;
  q?: string;
  page?: number;
}

export function parseInquiryFilter(params: SearchParams): InquiryFilter {
  const pick = <T extends string>(items: readonly { value: T }[], key: string) =>
    items.find(({ value }) => value === readParam(params, key))?.value;
  return {
    status: pick(INQUIRY_STATUSES, "status"),
    type: pick(INQUIRY_TYPES, "type"),
    q: readParam(params, "q").slice(0, 50) || undefined,
    page: readPage(params),
  };
}

/** 목록 조건 → status=…&page=…. 상세·추가 화면의 주소에도 붙여 '목록으로'가 같은 자리로 돌아가게 합니다. */
export function inquiryQuery({ status, type, q, page = 1 }: InquiryFilter) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (type) params.set("type", type);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  return params.toString();
}

/** inquiriesHref(filter) 목록 · inquiriesHref(filter, 43) 상세 · inquiriesHref(filter, "new") 추가 */
export function inquiriesHref(filter: InquiryFilter, target?: number | "new") {
  const query = inquiryQuery(filter);
  return `${ADMIN_ROUTES.inquiries}${target ? `/${target}` : ""}${query ? `?${query}` : ""}`;
}

/** 문의 종류·검색어 조건. 검색은 이름·연락처·차종에서 공백과 하이픈을 무시하고 찾습니다. */
function filterWhere({ type, q = "" }: InquiryFilter) {
  const conditions: string[] = [];
  const values: string[] = [];
  if (type) {
    conditions.push("type = ?");
    values.push(type);
  }
  const pattern = likePattern(q);
  if (pattern) {
    const matches = ["name", "phone", "car"].map(
      (column) => `replace(replace(${column}, ' ', ''), '-', '') LIKE ? ESCAPE '\\'`,
    );
    conditions.push(`(${matches.join(" OR ")})`);
    values.push(pattern, pattern, pattern);
  }
  return { conditions, values };
}

/** 상태별 건수. 없는 상태는 0 */
export async function getStatusCounts(filter: InquiryFilter = {}) {
  const db = await getDb();
  const { conditions, values } = filterWhere(filter);
  const { results } = await db
    .prepare(
      `SELECT status, count(*) AS total FROM inquiries
       ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} GROUP BY status`,
    )
    .bind(...values)
    .all<{ status: string; total: number }>();
  const totals = new Map(results.map(({ status, total }) => [status, total]));
  return INQUIRY_STATUSES.map((status) => ({ ...status, total: totals.get(status.value) ?? 0 }));
}

export const INQUIRIES_PER_PAGE = 10;

/** 문의 목록(접수일 최신순)과 상태별 건수. 연락처는 가운데를 가려서 내보냅니다. */
export async function getInquiries(filter: InquiryFilter) {
  const counts = await getStatusCounts(filter);
  const all = counts.reduce((sum, { total }) => sum + total, 0);
  const total = filter.status ? (counts.find(({ value }) => value === filter.status)?.total ?? 0) : all;
  const totalPages = Math.max(1, Math.ceil(total / INQUIRIES_PER_PAGE));
  const page = Math.min(filter.page ?? 1, totalPages);

  const { conditions, values } = filterWhere(filter);
  if (filter.status) {
    conditions.push("status = ?");
    values.push(filter.status);
  }
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT ${COLUMNS} FROM inquiries ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
       ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .bind(...values, INQUIRIES_PER_PAGE, (page - 1) * INQUIRIES_PER_PAGE)
    .all<InquiryRow>();

  const rows = results.map(toSummary).map((item) => ({
    id: item.id,
    href: inquiriesHref({ ...filter, page }, item.id),
    type: typeLabel(item),
    name: item.name,
    phone: maskPhone(item.phone),
    car: item.car ?? "-",
    parts: partsLabel(item.parts),
    method: methodLabel(item),
    reserved: item.reservedAt ? formatLocal(item.reservedAt) : "-",
    created: toKoreanDate(item.createdAt).replaceAll("-", "."),
    status: item.status,
  }));
  return { rows, counts, all, total, totalPages, page };
}

export type InquiryListRow = Awaited<ReturnType<typeof getInquiries>>["rows"][number];

export interface InquiryLog {
  id: number;
  author: string;
  body: string;
  /** UTC */
  createdAt: string;
}

/** 문의 한 건과 메모·처리 이력(최신순). 없으면 null */
export async function getInquiry(id: number) {
  const db = await getDb();
  const [inquiry, logs] = await Promise.all([
    db
      .prepare(`SELECT ${COLUMNS}, email, plate, vin, message, agreed_at AS agreedAt FROM inquiries WHERE id = ?`)
      .bind(id)
      .first<
        InquiryRow & { email: string; plate: string | null; vin: string | null; message: string; agreedAt: string | null }
      >(),
    db
      .prepare(
        "SELECT id, kind, author, body, created_at AS createdAt FROM inquiry_logs WHERE inquiry_id = ? ORDER BY id DESC",
      )
      .bind(id)
      .all<InquiryLog & { kind: "memo" | "event" }>(),
  ]);
  if (!inquiry) return null;
  return {
    ...inquiry,
    parts: toSummary(inquiry).parts,
    memos: logs.results.filter(({ kind }) => kind === "memo"),
    events: logs.results.filter(({ kind }) => kind === "event"),
  };
}

/** 새로 접수된(아직 처리하지 않은) 문의 수 — 사이드바 숫자 */
export async function countNewInquiries() {
  const db = await getDb();
  return (await db.prepare("SELECT count(*) AS total FROM inquiries WHERE status = 'received'").first<number>("total")) ?? 0;
}

export async function getRecentInquiries(limit: number) {
  const db = await getDb();
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM inquiries ORDER BY created_at DESC, id DESC LIMIT ?`)
    .bind(limit)
    .all<InquiryRow>();
  return results.map(toSummary);
}

/** 그날(한국 날짜) 확정된 일정, 시간순 */
export async function getSchedule(date: string) {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT ${COLUMNS} FROM inquiries
       WHERE status = 'reserved' AND reserved_at >= ? AND reserved_at <= ? ORDER BY reserved_at, id`,
    )
    .bind(`${date}T00:00`, `${date}T23:59`)
    .all<InquiryRow>();
  return results.map(toSummary);
}
