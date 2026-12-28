"use server";

/** 회사 기본 정보 저장. '회사 정보' 권한이 필요합니다. */
import { refresh } from "next/cache";
import { DEFAULT_COMPANY, SNS, type CompanyInfo } from "@/constants/site";
import { requireAdmin } from "@/lib/admin/session";
import { COMPANY_MAX, type CompanyErrors } from "@/lib/admin/site-input";
import { checkText, collect, isEmail, toText } from "@/lib/admin/validate";
import { COMPANY_KEY, toMainTel, writeSetting } from "@/lib/site";

const isPhone = (value: string) => /^[\d\s~,/()-]+$/.test(value) && /^\d{8,12}$/.test(toMainTel(value).replace(/\D/g, ""));
const isWebLink = (value: string) => /^https?:\/\/\S+$/.test(value) && URL.canParse(value);

export async function saveCompany(input: Partial<CompanyInfo>): Promise<CompanyErrors | null> {
  await requireAdmin("company");
  const keys = Object.keys(DEFAULT_COMPANY) as (keyof CompanyInfo)[];
  const info = Object.fromEntries(keys.map((key) => [key, toText(input?.[key])])) as unknown as CompanyInfo;

  const required = (key: keyof CompanyInfo, empty: string) => checkText(info[key], COMPANY_MAX, empty);
  const optional = (key: keyof CompanyInfo) => (info[key] ? checkText(info[key], COMPANY_MAX, "") : undefined);
  const phone = "전화번호를 확인해 주세요. 예: 02-795-6144";
  const errors = collect<CompanyErrors>({
    tel: required("tel", "대표 전화를 입력해 주세요.") ?? (isPhone(info.tel) ? undefined : phone),
    fax: optional("fax") ?? (!info.fax || isPhone(info.fax) ? undefined : "팩스 번호를 확인해 주세요. 예: 02-795-6146"),
    email:
      required("email", "이메일을 입력해 주세요.") ??
      (isEmail(info.email) ? undefined : "이메일 주소를 확인해 주세요."),
    roadAddress: required("roadAddress", "도로명 주소를 입력해 주세요."),
    jibunAddress: optional("jibunAddress"),
    name: required("name", "회사명을 입력해 주세요."),
    ceo: required("ceo", "대표이사를 입력해 주세요."),
    businessNumber:
      required("businessNumber", "사업자등록번호를 입력해 주세요.") ??
      (/^\d{3}-\d{2}-\d{5}$/.test(info.businessNumber) ? undefined : "000-00-00000 형식으로 입력해 주세요."),
    weekday: required("weekday", "평일 운영 시간을 입력해 주세요."),
    saturday: optional("saturday"),
    holiday: optional("holiday"),
    ...Object.fromEntries(
      SNS.map(({ key }) => [
        key,
        optional(key) ?? (!info[key] || isWebLink(info[key]) ? undefined : "https://로 시작하는 주소를 입력해 주세요."),
      ]),
    ),
  });
  if (errors) return errors;

  await writeSetting(COMPANY_KEY, info);
  refresh();
  return null;
}
