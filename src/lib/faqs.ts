/** 자주 묻는 질문 조회 (Cloudflare D1, 바인딩 DB). 서버 컴포넌트에서만 씁니다. */
import { getDb } from "@/lib/db";

export interface Faq {
  id: number;
  category: string;
  question: string;
  /** 줄바꿈이 있는 일반 글 */
  answer: string;
}

export async function getFaqs() {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, category, question, answer FROM faqs ORDER BY sort_order, id")
    .all<Faq>();
  return results;
}
