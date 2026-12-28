-- Active: 1743553708211@@127.0.0.1@3306
-- 로컬 개발 전용 관리자 계정. 비밀번호가 공개되어 있으므로 운영 DB(--remote)에는 절대 실행하지 않습니다.
-- 운영 계정은 npm run admin:create -- --remote 로 만듭니다.
--   localadmin / local-aba62ed6   최고 관리자
--   localstaff / local-86341c05   일반 관리자(게시물만)
INSERT INTO admins (login_id, name, role, menus, password_hash) VALUES
  ('localadmin', '로컬 관리자', 'super', '[]', 'pbkdf2:100000:aPaRalOHOaS+R3BAbPUO5g==:Fln3CnhMbchjSTAnZ8ozsyp9/PlRUm+tacGX7e3IRdQ='),
  ('localstaff', '로컬 담당자', 'staff', '["posts"]', 'pbkdf2:100000:rvGeQW6sQr42dBTem147Ag==:L3dH+R7Z4/Skju/3Z2XwCoAKTf41+PurlE3HdiG/8IY=')
ON CONFLICT (login_id) DO UPDATE SET name = excluded.name, role = excluded.role, menus = excluded.menus, password_hash = excluded.password_hash;
