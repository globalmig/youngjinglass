"use client";

/** 관리자 계정 목록 — Figma 'Account Table'. 데스크탑은 표, 모바일·태블릿은 [내용 | 관리] 두 칸 목록입니다. */
import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { deleteAccount } from "@/app/admin/(console)/settings/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { IconButton } from "@/components/admin/IconButton";
import { AccountDialog } from "@/components/admin/settings/AccountDialog";
import { Button } from "@/components/common/Button";
import { ADMIN_PERMISSIONS, ADMIN_ROLES } from "@/constants/admin";
import type { Account } from "@/lib/admin/accounts";

export function AccountAddButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={null} leadingIcon="add" onClick={() => setOpen(true)}>
        계정 추가
      </Button>
      {open && <AccountDialog account={null} isMe={false} onClose={() => setOpen(false)} />}
    </>
  );
}

const roleLabel = ({ role }: Account) => ADMIN_ROLES.find(({ value }) => value === role)?.label;
const menusLabel = ({ role, menus }: Account) =>
  role === "super"
    ? "전체 메뉴"
    : ADMIN_PERMISSIONS.filter(({ value }) => menus.includes(value))
        .map(({ label }) => label)
        .join(", ");

export function AccountTable({ accounts, myId }: { accounts: Account[]; myId: number }) {
  const [editing, setEditing] = useState<Account | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const handleDelete = () =>
    startTransition(async () => {
      if (!deleting) return;
      try {
        const failed = await deleteAccount(deleting.id);
        if (failed) return setError(failed);
        setDeleting(null);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setError("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });

  return (
    <>
      <table className="block w-full text-left text-caption text-gray-600 lg:table lg:table-fixed">
        <thead className="hidden border-y border-gray-200 bg-gray-50 text-label-s lg:table-header-group">
          <tr className="*:py-4 *:pr-[clamp(0.5rem,2.5vw-1.5rem,1.5rem)] *:font-medium">
            <th scope="col" className="w-[clamp(7rem,8.75vw,10.5rem)] pl-6">
              이름
            </th>
            <th scope="col" className="w-[clamp(6.5rem,9.58vw,11.5rem)]">
              아이디
            </th>
            <th scope="col" className="w-[clamp(5.5rem,7.5vw,9rem)]">
              권한
            </th>
            <th scope="col">사용할 수 있는 메뉴</th>
            <th scope="col" className="w-[clamp(8rem,8.54vw,10.25rem)]">
              마지막 로그인
            </th>
            <th scope="col" className="w-[clamp(6.875rem,6.25vw,7.5rem)]">
              관리
            </th>
          </tr>
        </thead>
        <tbody className="block border-t border-gray-200 lg:table-row-group lg:border-t-0">
          {accounts.map((account) => {
            const isMe = account.id === myId;
            return (
              <tr
                key={account.id}
                className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-gray-200 px-5 py-4 last:border-b-0 md:px-6 lg:table-row lg:*:py-4 lg:*:pr-[clamp(0.5rem,2.5vw-1.5rem,1.5rem)]"
              >
                <td className="min-w-0 text-label-m break-all text-gray-900 lg:pl-6 lg:text-label-s">{account.name}</td>
                <td className="col-start-1 break-all">{account.loginId}</td>
                <td className="col-start-1 text-label-s text-brand-primary">{roleLabel(account)}</td>
                <td className="col-start-1 text-gray-900 lg:text-body-s">{menusLabel(account)}</td>
                <td className="col-start-1 whitespace-nowrap">
                  <span className="lg:hidden">마지막 로그인 </span>
                  {account.lastLogin}
                </td>
                <td className="col-start-2 row-span-5 row-start-1">
                  <div className="flex gap-2">
                    <IconButton icon="edit" label={`${account.name} 계정 수정`} onClick={() => setEditing(account)} />
                    <IconButton
                      icon="delete"
                      label={`${account.name} 계정 삭제`}
                      aria-disabled={isMe}
                      title={isMe ? "로그인한 계정은 삭제할 수 없습니다" : undefined}
                      onClick={() => {
                        if (isMe) return;
                        setError("");
                        setDeleting(account);
                      }}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {editing && <AccountDialog account={editing} isMe={editing.id === myId} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="계정을 삭제할까요?"
          confirmLabel="삭제"
          pending={pending}
          error={error}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          &apos;{deleting.name}&apos;({deleting.loginId}) 계정은 바로 로그아웃되고 다시 로그인할 수 없으며, 되돌릴 수
          없습니다.
        </ConfirmDialog>
      )}
    </>
  );
}
