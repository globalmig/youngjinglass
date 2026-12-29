import type { Metadata } from "next";
import { LegalPage } from "@/components/user/LegalPage";
import { TERMS } from "@/constants/legal";

export const metadata: Metadata = {
  title: TERMS.title,
  description: "영진안전유리 홈페이지의 이용약관입니다.",
};

export default function TermsPage() {
  return <LegalPage document={TERMS} />;
}
