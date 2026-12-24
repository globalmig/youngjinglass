-- 작업 사례 게시물 (body: Tiptap JSON 문서)
CREATE TABLE works (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand TEXT NOT NULL,
  title TEXT NOT NULL,
  cover TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TEXT NOT NULL -- YYYY-MM-DD
);
CREATE INDEX idx_works_published ON works (published_at DESC, id DESC);
CREATE INDEX idx_works_brand ON works (brand, published_at DESC, id DESC);

-- 관리자가 바꾸는 공통 문구·설정 (value: JSON)
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
