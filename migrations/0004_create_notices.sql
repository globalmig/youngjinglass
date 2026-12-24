-- 공지사항 (body: Tiptap JSON 문서)
CREATE TABLE notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0, -- 1: 목록 상단 고정('공지' 배지)
  published_at TEXT NOT NULL -- YYYY-MM-DD
);
CREATE INDEX idx_notices_order ON notices (pinned DESC, published_at DESC, id DESC);
