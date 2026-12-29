"use server";

/**
 * 문의 접수: 입력 검사 → Turnstile 검증 → D1 저장 → 담당자 이메일 알림(설정한 경우, lib/notify.ts)
 * Turnstile 키(TURNSTILE_SITE_KEY·TURNSTILE_SECRET_KEY)가 없으면 접수하지 않습니다.
 */
import { headers } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { quoteColumns, readInquiry, validateInquiry, type InquiryErrors } from "@/lib/inquiry";
import { notifyInquiry } from "@/lib/notify";

export type InquiryResult = { ok: true } | { ok: false; reason: "invalid"; errors: InquiryErrors } | { ok: false; reason: "failed" };

async function verifyTurnstile(token: FormDataEntryValue | null, secret: string | undefined) {
  if (!secret || typeof token !== "string" || !token) return false;
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  });
  const result = (await response.json()) as { success: boolean };
  return result.success;
}

export async function submitInquiry(form: FormData): Promise<InquiryResult> {
  const values = readInquiry(form);
  const errors = validateInquiry(values);
  if (Object.keys(errors).length > 0) return { ok: false, reason: "invalid", errors };

  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    if (!(await verifyTurnstile(form.get("turnstileToken"), env.TURNSTILE_SECRET_KEY))) {
      return { ok: false, reason: "failed" };
    }

    // email: 더 이상 받지 않지만 열이 NOT NULL이라 빈 값을 넣습니다.
    const id = await env.DB.prepare(
      `INSERT INTO inquiries (type, name, phone, email, car, plate, vin, parts, method, region, message, agreed_at)
       VALUES (?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) RETURNING id`,
    )
      .bind(values.type, values.name, values.phone, ...quoteColumns(values), values.message)
      .first<number>("id");
    // 접수 화면이 메일 발송을 기다리지 않게 합니다.
    if (id) ctx.waitUntil(notifyInquiry(id, values, (await headers()).get("host")));
    return { ok: true };
  } catch (error) {
    // 개인정보가 로그에 남지 않도록 오류 이름만 기록합니다.
    console.error("문의 저장 실패", error instanceof Error ? error.name : "unknown");
    return { ok: false, reason: "failed" };
  }
}
