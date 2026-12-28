/**
 * 관리자 비밀번호 해시 (PBKDF2-SHA256). 저장 형식: pbkdf2:반복 횟수:솔트:해시
 * 반복 횟수는 Cloudflare Workers가 허용하는 최댓값입니다. scripts/create-admin.mjs와 형식이 같아야 합니다.
 */
const ITERATIONS = 100_000;

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2:${ITERATIONS}:${toBase64(salt)}:${toBase64(await derive(password, salt, ITERATIONS))}`;
}

/** stored가 없으면(없는 아이디) 같은 시간만큼 계산하고 false를 돌려줍니다. 응답 시간으로 아이디를 알아낼 수 없게 합니다. */
export async function verifyPassword(password: string, stored: string | undefined) {
  const [, iterations, salt, hash] = stored?.split(":") ?? [];
  const actual = await derive(password, salt ? fromBase64(salt) : new Uint8Array(16), Number(iterations) || ITERATIONS);
  if (!hash) return false;
  const expected = fromBase64(hash);
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
  return diff === 0;
}
