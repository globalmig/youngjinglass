import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { LocationSection } from "@/components/user/location/LocationSection";

export const metadata: Metadata = {
  title: "오시는 길",
  description: "영진안전유리는 서울특별시 광진구 자양번영로 17 영진빌딩 2층에 있습니다. 지도와 주소를 확인하세요.",
};

// 오시는 길 (Figma 페이지별 디자인 > desktop-location 192:353)
export default function LocationPage() {
  return (
    <main id="main">
      <LocationSection />
      <ContactSection />
    </main>
  );
}
