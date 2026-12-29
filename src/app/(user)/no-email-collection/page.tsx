import type { Metadata } from "next";
import { LegalPage } from "@/components/user/LegalPage";
import { NO_EMAIL_COLLECTION } from "@/constants/legal";

export const metadata: Metadata = {
  title: NO_EMAIL_COLLECTION.title,
  description: "영진안전유리 홈페이지에 게시된 이메일 주소의 무단 수집을 거부합니다.",
};

export default function NoEmailCollectionPage() {
  return <LegalPage document={NO_EMAIL_COLLECTION} />;
}
