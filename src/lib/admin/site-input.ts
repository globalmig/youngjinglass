/** 메인 화면·회사 정보 입력값의 제한과 검사 결과. 화면과 서버가 함께 씁니다. */
import type { CompanyInfo, HeroCopy, PhotoKind } from "@/constants/site";

export const COMPANY_MAX = 200;
export const PHOTO_NAME_MAX = 30;
export const HERO_COPY_MAX: Record<keyof HeroCopy, number> = { eyebrow: 50, title: 60, description: 200 };
/** 사진 장수. 시설 사진이 0장이면 회사소개에서 구역을 숨깁니다. */
export const PHOTO_COUNT: Record<PhotoKind, { min: number; max: number }> = {
  hero: { min: 1, max: 5 },
  facility: { min: 0, max: 30 },
};

export type CompanyErrors = Partial<Record<keyof CompanyInfo | "form", string>>;
export type HeroCopyErrors = Partial<Record<keyof HeroCopy | "form", string>>;
export type PhotoErrors = Partial<Record<"photo" | "name" | "form", string>>;
