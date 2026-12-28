/** 오류가 난 입력칸으로 이동합니다. 편집기처럼 입력칸이 아닌 것은 data-field로 이름을 붙입니다. */
export function focusByName(form: HTMLElement | null, name: string | undefined) {
  if (name) form?.querySelector<HTMLElement>(`[name="${name}"], [data-field="${name}"]`)?.focus();
}
