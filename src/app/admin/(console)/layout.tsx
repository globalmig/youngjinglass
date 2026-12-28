/** 로그인한 관리자 화면의 공통 틀: 사이드바 + 본문. 권한은 페이지마다 requireAdmin으로 다시 확인합니다. */
import { Sidebar } from "@/components/admin/Sidebar";
import { ADMIN_MENU } from "@/constants/admin";
import { countNewInquiries } from "@/lib/admin/inquiries";
import { canAccess, requireAdmin } from "@/lib/admin/session";

export default async function ConsoleLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const newInquiries = canAccess(admin, "inquiries") ? await countNewInquiries() : 0;

  return (
    <div className="min-h-dvh bg-gray-50 lg:flex">
      <a
        href="#main"
        className="sr-only z-60 rounded-lg bg-brand-primary px-4 py-3 text-label-m text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        본문 바로가기
      </a>
      <Sidebar menu={ADMIN_MENU.filter(({ access }) => canAccess(admin, access))} newInquiries={newInquiries} />
      <main
        id="main"
        className="flex min-w-0 flex-1 flex-col gap-6 px-5 py-8 md:p-10 lg:gap-8 lg:p-[clamp(1.5rem,2.5vw,3rem)]"
      >
        {children}
      </main>
    </div>
  );
}
