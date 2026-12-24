/** Cloudflare D1(바인딩 DB) 조회 공용 함수. 서버에서만 씁니다. */
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

/** 검색어 → LIKE 조건값(ESCAPE '\'). 공백·하이픈을 무시합니다(E CLASS = E-CLASS). 검색어가 없으면 null */
export function likePattern(q: string) {
  const keyword = q.replace(/[\s-]/g, "");
  return keyword ? `%${keyword.replace(/[\\%_]/g, "\\$&")}%` : null;
}

export type SearchParams = Record<string, string | string[] | undefined>;

/** 주소의 ?key= 값 (여러 개면 첫 번째) */
export const readParam = (params: SearchParams, key: string) => [params[key]].flat()[0]?.trim() ?? "";

/** 주소의 ?page= 값. 잘못된 값은 1 */
export function readPage(params: SearchParams) {
  const page = Number(readParam(params, "page"));
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
