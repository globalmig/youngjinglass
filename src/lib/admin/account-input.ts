/** 관리자 계정 입력값의 제한과 검사 결과. 화면과 서버가 함께 씁니다. 아이디·비밀번호 규칙은 scripts/create-admin.mjs와 같아야 합니다. */
export const ACCOUNT_MAX = { name: 20, loginId: 20, password: 200 } as const;
export const PASSWORD_MIN = 10;

export interface AccountInput {
  name: string;
  loginId: string;
  /** 수정할 때 비어 있으면 바꾸지 않습니다. */
  password: string;
  role: string;
  menus: string[];
}

/** 새 문의 알림을 받을 이메일 */
export const NOTIFY_EMAIL_MAX = 100;
export type NotifyErrors = Partial<Record<"email1" | "email2" | "form", string>>;

export type AccountErrors = Partial<Record<keyof AccountInput | "form", string>>;
