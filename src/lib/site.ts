/** 관리자에서 바꾸는 홈페이지 정보 (D1 settings 표). 서버 컴포넌트에서만 씁니다. */
import { cache } from "react";
import {
  DEFAULT_COMPANY,
  DEFAULT_HERO_COPY,
  DEFAULT_PHOTOS,
  SITE_NAME,
  SNS,
  type CompanyInfo,
  type HeroCopy,
  type PhotoKind,
  type SitePhoto,
} from "@/constants/site";
import { getDb } from "@/lib/db";

export const COMPANY_KEY = "company";
export const HERO_COPY_KEY = "hero_copy";
export const NOTIFY_KEY = "notify_emails";
export const PHOTO_KEYS: Record<PhotoKind, string> = {
  hero: "hero_photos",
  work: "work_photos",
  facility: "facility_photos",
};

/** 한 요청 안에서는 한 번만 조회합니다. */
const readSettings = cache(async () => {
  const db = await getDb();
  const keys = [COMPANY_KEY, HERO_COPY_KEY, NOTIFY_KEY, ...Object.values(PHOTO_KEYS)];
  const { results } = await db
    .prepare(`SELECT key, value FROM settings WHERE key IN (${keys.map(() => "?").join(", ")})`)
    .bind(...keys)
    .all<{ key: string; value: string }>();
  return new Map(results.map(({ key, value }) => [key, JSON.parse(value) as unknown]));
});

export async function writeSetting(key: string, value: unknown) {
  const db = await getDb();
  await db
    .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value")
    .bind(key, JSON.stringify(value))
    .run();
}

/** 여러 회선이 적힌 번호에서 앞 번호. 예) 02-795-6144~5 → 02-795-6144 */
export const toMainTel = (tel: string) => tel.split(/[~,/]/)[0].trim();

/** 저장된 값 그대로 (관리자 입력 화면) */
export async function getCompanyInfo(): Promise<CompanyInfo> {
  const saved = (await readSettings()).get(COMPANY_KEY) as Partial<CompanyInfo> | undefined;
  return { ...DEFAULT_COMPANY, ...saved };
}

/** 화면에 쓰는 회사 정보: 저장된 값 + 전화 링크·운영 시간 줄·지도 주소 */
export const getCompany = cache(async () => {
  const info = await getCompanyInfo();
  const mainTel = toMainTel(info.tel);
  // 지도 검색에는 괄호·쉼표 뒤의 건물명과 층을 뺍니다.
  const mapAddress = info.roadAddress.split(/[(,]/)[0].trim();
  const encoded = encodeURIComponent(mapAddress);
  return {
    ...info,
    /** 대표 번호 하나. 예) 02-795-6144 */
    mainTel,
    telHref: `tel:${mainTel.replace(/\D/g, "")}`,
    hours: [
      `평일 ${info.weekday}`,
      info.saturday && `토요일 ${info.saturday}`,
      info.holiday && `일요일·공휴일 ${info.holiday}`,
    ].filter(Boolean),
    /** 주소가 등록된 SNS만 */
    sns: SNS.map((item) => ({ ...item, href: info[item.key] })).filter(({ href }) => href),
    map: {
      // 구글맵 iframe(API 키 불필요, z: 확대 단계). 회사명을 함께 검색해야 정보 창에 상호가 나옵니다.
      embed: `https://www.google.com/maps?q=${encodeURIComponent(`${SITE_NAME} ${mapAddress}`)}&hl=ko&z=17&output=embed`,
      kakao: `https://map.kakao.com/link/search/${encoded}`,
      naver: `https://map.naver.com/p/search/${encoded}`,
    },
  };
});

export type Company = Awaited<ReturnType<typeof getCompany>>;

export async function getHeroCopy() {
  return ((await readSettings()).get(HERO_COPY_KEY) as HeroCopy | undefined) ?? DEFAULT_HERO_COPY;
}

/** 새 문의 알림을 받을 이메일 1~2개. 정하기 전에는 회사 대표 이메일 */
export async function getNotifyEmails() {
  return ((await readSettings()).get(NOTIFY_KEY) as string[] | undefined) ?? [(await getCompanyInfo()).email];
}

export async function getSitePhotos(kind: PhotoKind) {
  return ((await readSettings()).get(PHOTO_KEYS[kind]) as SitePhoto[] | undefined) ?? DEFAULT_PHOTOS[kind];
}
