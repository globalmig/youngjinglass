-- 문의 메모와 처리 이력 (문의를 지우면 함께 지워집니다)
CREATE TABLE inquiry_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquiry_id INTEGER NOT NULL REFERENCES inquiries (id) ON DELETE CASCADE,
  kind TEXT NOT NULL, -- memo(메모) · event(처리 이력)
  author TEXT NOT NULL, -- 작성 당시 관리자 이름
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) -- UTC
);
CREATE INDEX idx_inquiry_logs_inquiry ON inquiry_logs (inquiry_id, kind, id DESC);
