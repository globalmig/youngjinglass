/** 서버 액션의 입력값 검사 도우미 */
export const toText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export const isEmail = (value: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(value);

export function checkText(value: string, max: number, empty: string) {
  if (!value) return empty;
  return value.length > max ? `${max}자까지 입력할 수 있습니다.` : undefined;
}

/** 값이 있는 오류만 남깁니다. 오류가 없으면 null */
export function collect<T extends object>(errors: T) {
  const found = Object.entries(errors).filter(([, message]) => message);
  return found.length > 0 ? (Object.fromEntries(found) as T) : null;
}
