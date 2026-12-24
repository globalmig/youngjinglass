"use server";

/**
 * 문의 접수: 입력 검사 → Turnstile 검증 → D1 저장
 * Turnstile 키(TURNSTILE_SITE_KEY·TURNSTILE_SECRET_KEY)가 없으면 접수하지 않습니다.
 * TODO: 담당자 이메일 알림 (고객사 확인 후)
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { readInquiry, validateInquiry, type InquiryErrors } from "@/lib/inquiry";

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
    const { env } = await getCloudflareContext({ async: true });
    if (!(await verifyTurnstile(form.get("turnstileToken"), env.TURNSTILE_SECRET_KEY))) {
      return { ok: false, reason: "failed" };
    }

    // 일반 문의에는 견적 정보를, 내방에는 출장 지역을 저장하지 않습니다.
    const quote = values.type === "quote";
    await env.DB.prepare(
      `INSERT INTO inquiries (type, name, phone, email, car, plate, vin, parts, method, region, message, agreed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
    )
      .bind(
        values.type,
        values.name,
        values.phone,
        values.email,
        quote ? values.car : null,
        quote ? values.plate : null,
        (quote && values.vin) || null,
        quote ? JSON.stringify(values.parts) : null,
        quote ? values.method : null,
        quote && values.method === "mobile" ? values.region : null,
        values.message,
      )
      .run();
    return { ok: true };
  } catch (error) {
    // 개인정보가 로그에 남지 않도록 오류 이름만 기록합니다.
    console.error("문의 저장 실패", error instanceof Error ? error.name : "unknown");
    return { ok: false, reason: "failed" };
  }
}
