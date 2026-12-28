-- 관리자 계정 (비밀번호는 해시만 저장)
CREATE TABLE admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL, -- super(최고 관리자) · staff(일반 관리자)
  menus TEXT NOT NULL DEFAULT '[]', -- 일반 관리자가 쓸 수 있는 메뉴 JSON 배열: inquiries · posts · main · company
  password_hash TEXT NOT NULL,
  last_login_at TEXT, -- UTC
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) -- UTC
);

-- 로그인 상태 (쿠키 값은 저장하지 않고 해시만 저장)
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL -- UTC
);
CREATE INDEX idx_admin_sessions_admin ON admin_sessions (admin_id);

-- 로그인 시도 횟수 (연속 실패 제한). 기한이 지난 행은 다음 로그인 때 지웁니다.
CREATE TABLE admin_login_attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TEXT NOT NULL -- UTC
);

-- 확정된 작업 일정 (한국 시간 YYYY-MM-DDTHH:MM). 상태가 '예약 확정'일 때 씁니다.
ALTER TABLE inquiries ADD COLUMN reserved_at TEXT;
CREATE INDEX idx_inquiries_status ON inquiries (status, reserved_at);
