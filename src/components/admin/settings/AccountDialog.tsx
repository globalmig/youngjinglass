"use client";

/** 계정 추가·수정 창 — Figma 'Modal / Account'. account가 null이면 새 계정이며 비밀번호가 필수입니다. */
import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { saveAccount } from "@/app/admin/(console)/settings/actions";
import { FormDialog } from "@/components/admin/FormDialog";
import { Choice, ChoiceGroup, Field } from "@/components/common/Field";
import { ADMIN_PERMISSIONS, ADMIN_ROLES } from "@/constants/admin";
import { ACCOUNT_MAX, PASSWORD_MIN, type AccountErrors } from "@/lib/admin/account-input";
import type { Account } from "@/lib/admin/accounts";
import { focusByName } from "@/lib/focusByName";

interface AccountDialogProps {
  account: Account | null;
  /** 로그인한 자기 계정이면 권한을 바꿀 수 없습니다. */
  isMe: boolean;
  onClose: () => void;
}

export function AccountDialog({ account, isMe, onClose }: AccountDialogProps) {
  const [role, setRole] = useState<string>(account?.role ?? "staff");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<AccountErrors>({});
  const [pending, startTransition] = useTransition();

  const handleSubmit = (form: HTMLFormElement) => {
    if (pending) return;
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "");
    startTransition(async () => {
      try {
        const found = await saveAccount(account?.id ?? null, {
          name: read("name"),
          loginId: read("loginId"),
          password: read("password"),
          role,
          menus: data.getAll("menus").map(String),
        });
        if (!found) return onClose();
        setErrors(found);
        focusByName(form, Object.keys(found)[0]);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <FormDialog
      title={account ? "계정 수정" : "계정 추가"}
      pending={pending}
      error={errors.form}
      onSubmit={handleSubmit}
      onChange={(name) => setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }))}
      onClose={onClose}
    >
      <div className="grid items-start gap-6 md:grid-cols-2 md:gap-3">
        <Field
          id="name"
          label="이름"
          required
          error={errors.name}
          maxLength={ACCOUNT_MAX.name}
          defaultValue={account?.name}
          autoComplete="off"
          placeholder="예) 상담 담당"
        />
        <Field
          id="loginId"
          label="아이디"
          required
          error={errors.loginId}
          maxLength={ACCOUNT_MAX.loginId}
          defaultValue={account?.loginId}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="영문 소문자·숫자 4~20자"
        />
      </div>
      <Field
        id="password"
        label={account ? "새 비밀번호" : "비밀번호"}
        required={!account}
        type={visible ? "text" : "password"}
        error={errors.password}
        maxLength={ACCOUNT_MAX.password}
        autoComplete="new-password"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={account ? "바꿀 때만 입력하세요" : `${PASSWORD_MIN}자 이상 입력하세요`}
        helper={
          <label className="flex cursor-pointer items-center gap-2 self-start text-caption text-gray-600">
            <input
              type="checkbox"
              checked={visible}
              onChange={(event) => setVisible(event.target.checked)}
              className="size-4 cursor-pointer accent-brand-primary"
            />
            비밀번호 표시
          </label>
        }
      />
      {isMe ? (
        <p className="text-caption text-gray-600">로그인한 계정의 권한은 바꿀 수 없습니다.</p>
      ) : (
        <ChoiceGroup id="role" label="권한" required error={errors.role} className="grid-cols-2 gap-2!">
          {ADMIN_ROLES.map(({ value, label }) => (
            <Choice
              key={value}
              type="radio"
              name="role"
              value={value}
              checked={role === value}
              onChange={() => setRole(value)}
            >
              {label}
            </Choice>
          ))}
        </ChoiceGroup>
      )}
      {role === "staff" && (
        <ChoiceGroup
          id="menus"
          label="사용할 수 있는 메뉴"
          required
          hint="(복수 선택 가능)"
          error={errors.menus}
          className="grid-cols-2 gap-2!"
        >
          {ADMIN_PERMISSIONS.map(({ value, label }) => (
            <Choice
              key={value}
              type="checkbox"
              name="menus"
              value={value}
              defaultChecked={account?.menus.includes(value)}
            >
              {label}
            </Choice>
          ))}
        </ChoiceGroup>
      )}
    </FormDialog>
  );
}
