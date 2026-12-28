import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { LocationSection } from "@/components/user/location/LocationSection";
import { getCompany } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { roadAddress } = await getCompany();
  return { title: "오시는 길", description: `영진안전유리 주소: ${roadAddress}. 지도와 주소를 확인하세요.` };
}

// 오시는 길 (Figma 페이지별 디자인 > desktop-location 192:353)
export default function LocationPage() {
  return (
    <main id="main">
      <LocationSection />
      <ContactSection />
    </main>
  );
}
