/**
 * 새 문의 이메일 알림 (Cloudflare Email Service). 서버에서만 씁니다.
 * wrangler.jsonc에 발송 바인딩(EMAIL)과 보내는 주소(MAIL_FROM)를 설정해야 메일이 나갑니다. 없으면 아무것도 보내지 않습니다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { ADMIN_ROUTES } from "@/constants/admin";
import { SITE_NAME } from "@/constants/site";
import { INQUIRY_TYPES, type InquiryValues } from "@/lib/inquiry";
import { getNotifyEmails } from "@/lib/site";

async function getMailer() {
  const { env } = await getCloudflareContext({ async: true });
  // 설정하기 전에는 자동으로 만든 타입(cloudflare-env.d.ts)에 없어 직접 적습니다.
  const { EMAIL, MAIL_FROM } = env as { EMAIL?: SendEmail; MAIL_FROM?: string };
  return EMAIL && MAIL_FROM ? { email: EMAIL, from: MAIL_FROM } : null;
}

export const canSendMail = async () => (await getMailer()) !== null;

/** 메일에는 연락처와 문의 내용을 넣지 않고, 관리자 페이지에서 확인하게 합니다. 실패해도 문의 접수에는 영향이 없습니다. */
export async function notifyInquiry(id: number, { type, name, car, parts }: InquiryValues, host: string | null) {
  try {
    const mailer = await getMailer();
    if (!mailer) return;
    const label = INQUIRY_TYPES.find(({ value }) => value === type)?.label ?? "문의";
    await mailer.email.send({
      to: await getNotifyEmails(),
      from: { email: mailer.from, name: SITE_NAME },
      subject: `[${SITE_NAME}] 새 ${label}가 접수되었습니다`,
      text: [
        `홈페이지에 새 ${label}가 접수되었습니다.`,
        "",
        `이름: ${name || "미입력"}`,
        ...(type === "quote" ? [`차종 · 연식: ${car || "미입력"}`, `교환 부위: ${parts.join(", ")}`] : []),
        "",
        "연락처와 문의 내용은 관리자 페이지에서 확인해 주세요.",
        ...(host ? [`https://${host}${ADMIN_ROUTES.inquiries}/${id}`] : []),
      ].join("\n"),
    });
  } catch (error) {
    // 개인정보가 로그에 남지 않도록 오류 이름만 기록합니다.
    console.error("문의 알림 메일 실패", error instanceof Error ? error.name : "unknown");
  }
}
