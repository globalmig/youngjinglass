import type { Metadata } from "next";
import { LegalPage } from "@/components/user/LegalPage";
import { PRIVACY } from "@/constants/legal";

export const metadata: Metadata = {
  title: PRIVACY.title,
  description: "영진안전유리 홈페이지의 개인정보취급방침입니다.",
};

export default function PrivacyPage() {
  return <LegalPage document={PRIVACY} />;
}
