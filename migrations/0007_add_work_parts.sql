-- 작업 사례 교환 부위 (JSON 배열, 값은 src/lib/inquiry.ts의 GLASS_PARTS). 기존 글은 제목으로 정합니다.
ALTER TABLE works ADD COLUMN parts TEXT NOT NULL DEFAULT '[]';
UPDATE works SET parts = CASE
  WHEN title LIKE '%전면유리%' THEN '["전면 유리"]'
  WHEN title LIKE '%후면유리%' OR title LIKE '%뒷유리%' THEN '["후면 유리"]'
  ELSE '["기타"]'
END;
