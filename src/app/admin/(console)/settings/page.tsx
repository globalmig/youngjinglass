/** 설정 · 계정 — Figma admin-settings */
import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { AccountAddButton, AccountTable } from "@/components/admin/settings/AccountTable";
import { NotifyForm } from "@/components/admin/settings/NotifyForm";
import { adminTitle } from "@/constants/admin";
import { getAccounts } from "@/lib/admin/accounts";
import { requireAdmin } from "@/lib/admin/session";
import { canSendMail } from "@/lib/notify";
import { getNotifyEmails } from "@/lib/site";

export const metadata: Metadata = { title: adminTitle("설정 · 계정") };

export default async function AdminSettingsPage() {
  const admin = await requireAdmin("super");
  const [accounts, emails, enabled] = await Promise.all([getAccounts(), getNotifyEmails(), canSendMail()]);
  return (
    <>
      <PageHeader
        title="설정 · 계정"
        description="관리자 계정과 권한, 새 문의 알림을 받을 이메일을 관리합니다."
        actions={<AccountAddButton />}
      />
      <section aria-labelledby="accounts-title" className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-col gap-1 p-5 md:p-6">
          <h3 id="accounts-title" className="text-title-1">
            관리자 계정
          </h3>
          <p className="text-caption text-gray-600">계정마다 사용할 수 있는 메뉴를 다르게 정할 수 있습니다.</p>
        </div>
        <AccountTable accounts={accounts} myId={admin.id} />
      </section>
      <NotifyForm emails={emails} enabled={enabled} />
    </>
  );
}
