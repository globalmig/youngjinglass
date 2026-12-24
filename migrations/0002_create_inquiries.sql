-- 견적·예약 문의
CREATE TABLE inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, -- 접수번호
  type TEXT NOT NULL, -- quote(견적) · general(일반)
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  car TEXT, -- 차종·연식. 아래 parts까지는 견적 문의만
  plate TEXT,
  vin TEXT,
  parts TEXT, -- 교환 부위 JSON 배열
  method TEXT, -- visit(내방) · mobile(출장)
  region TEXT, -- 출장 지역
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received', -- 접수. 나머지 상태는 관리자 페이지를 만들 때 정합니다.
  agreed_at TEXT, -- 개인정보 동의 시각(UTC). 관리자가 직접 추가한 문의는 비워 둡니다.
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) -- UTC
);
CREATE INDEX idx_inquiries_created ON inquiries (created_at DESC, id DESC);
