/**
 * 최고 관리자 계정 만들기 · 비밀번호 다시 정하기 (터미널에서 직접 실행)
 *   npm run admin:create              로컬 DB
 *   npm run admin:create -- --remote  운영 DB
 * 같은 아이디가 있으면 비밀번호를 바꾸고 최고 관리자로 지정하며, 그 계정의 로그인을 모두 끊습니다.
 * 비밀번호는 화면에 표시하지 않고 해시만 저장합니다. 해시 형식은 src/lib/admin/password.ts와 같아야 합니다.
 */
import { execFileSync } from "node:child_process";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline";

const target = process.argv.includes("--remote") ? "--remote" : "--local";
if (!process.stdin.isTTY) {
  console.error("비밀번호를 입력해야 하므로 터미널에서 직접 실행해 주세요.");
  process.exit(1);
}

function ask(question, hidden = false) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    // 질문을 표시한 뒤부터는 입력한 글자를 화면에 쓰지 않습니다.
    if (hidden) rl._writeToOutput = () => {};
  });
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

console.log(target === "--remote" ? "[운영 DB] 최고 관리자 계정" : "[로컬 DB] 최고 관리자 계정");
const loginId = (await ask("아이디(영문 소문자·숫자 4~20자): ")).trim().toLowerCase();
if (!/^[a-z0-9_]{4,20}$/.test(loginId)) fail("아이디는 영문 소문자·숫자·밑줄 4~20자로 입력해 주세요.");
const name = (await ask("이름: ")).trim();
if (!name || name.length > 20) fail("이름을 20자 이내로 입력해 주세요.");
const password = await ask("비밀번호(10자 이상, 화면에 표시되지 않음): ", true);
if (password.length < 10 || password.length > 200) fail("비밀번호는 10자 이상이어야 합니다.");
if ((await ask("비밀번호 확인: ", true)) !== password) fail("비밀번호가 서로 다릅니다.");

const ITERATIONS = 100_000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");
const stored = `pbkdf2:${ITERATIONS}:${salt.toString("base64")}:${hash.toString("base64")}`;
const sql = `INSERT INTO admins (login_id, name, role, password_hash) VALUES ('${loginId}', '${name.replaceAll("'", "''")}', 'super', '${stored}')
  ON CONFLICT (login_id) DO UPDATE SET name = excluded.name, role = 'super', password_hash = excluded.password_hash;
  DELETE FROM admin_sessions WHERE admin_id = (SELECT id FROM admins WHERE login_id = '${loginId}');`;

try {
  execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "d1", "execute", "DB", target, "-y", "--command", sql], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  console.log(`'${loginId}' 계정을 저장했습니다. /admin/login 에서 로그인하세요.`);
} catch {
  fail("저장하지 못했습니다. DB 마이그레이션(wrangler d1 migrations apply DB)을 먼저 적용했는지 확인해 주세요.");
}
