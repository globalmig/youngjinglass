"use server";

/** 메인 배너 문구 저장. '메인 화면' 권한이 필요합니다. 배너 사진은 photo-actions.ts에서 저장합니다. */
import { refresh } from "next/cache";
import type { HeroCopy } from "@/constants/site";
import { requireAdmin } from "@/lib/admin/session";
import { HERO_COPY_MAX, type HeroCopyErrors } from "@/lib/admin/site-input";
import { checkText, collect, toText } from "@/lib/admin/validate";
import { HERO_COPY_KEY, writeSetting } from "@/lib/site";

/** 폼으로 받은 줄바꿈(CRLF)을 한 글자로 맞춥니다. */
const toLines = (value: unknown) => toText(value).replace(/\r\n?/g, "\n");

export async function saveHeroCopy(input: Partial<HeroCopy>): Promise<HeroCopyErrors | null> {
  await requireAdmin("main");
  const copy: HeroCopy = {
    eyebrow: toText(input?.eyebrow),
    title: toLines(input?.title),
    description: toLines(input?.description),
  };
  const errors = collect<HeroCopyErrors>({
    eyebrow: checkText(copy.eyebrow, HERO_COPY_MAX.eyebrow, "상단 문구를 입력해 주세요."),
    title: checkText(copy.title, HERO_COPY_MAX.title, "제목을 입력해 주세요."),
    description: checkText(copy.description, HERO_COPY_MAX.description, "설명을 입력해 주세요."),
  });
  if (errors) return errors;

  await writeSetting(HERO_COPY_KEY, copy);
  refresh();
  return null;
}
