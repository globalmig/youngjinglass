-- 자주 묻는 질문 (category: 교환·출장·문의 — src/constants/faq.ts와 같은 값)
CREATE TABLE faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL -- 작은 값부터 표시
);
CREATE INDEX idx_faqs_order ON faqs (sort_order, id);
