/**
 * 상세 왼쪽 문의 안내 — Figma works-detail 'Sidebar' (lg 이상)
 * 본문을 스크롤하는 동안 고정됩니다. 1024px 미만에서는 숨기고 본문 아래 공통 Contact로 대신합니다.
 * --top: 처음 놓인 위치(화면 위에서 240px)에 고정합니다. 낮은 화면에서는 버튼이 잘리지 않게 더 위로 올립니다.
 */
import { ContactButtons } from "@/components/user/ContactButtons";
import { ContactInfoList } from "@/components/user/ContactInfoList";

export function ContactSidebar() {
  return (
    <aside
      aria-labelledby="sidebar-contact"
      className="sticky top-(--top) hidden h-[calc(100svh-var(--top))] w-grid-3 flex-col justify-between gap-8 pb-22 [--top:clamp(112px,100svh-640px,240px)] lg:flex"
    >
      <div className="flex flex-col gap-10">
        <h2 id="sidebar-contact" className="text-heading-4 text-gray-900">
          유리 교환 문의하기
        </h2>
        <ContactInfoList />
      </div>
      <ContactButtons />
    </aside>
  );
}
