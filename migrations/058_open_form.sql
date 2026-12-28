-- 새로 설치한 사이트에서 신청 양식을 바로 받을 수 있게 연다.
-- 관리자 계정이 있는 사이트와 안내를 직접 쓴 양식은 바꾸지 않는다.
UPDATE forms SET enabled=1,description='남겨 주신 연락처로 연락드려 상담 시간을 정합니다.',consent_text='이름, 연락처, 관심 분야를 상담 안내에 사용하는 데 동의합니다.',updated_at=unixepoch()*1000
WHERE id='consultation' AND enabled=0 AND description='' AND consent_text='' AND NOT EXISTS(SELECT 1 FROM users);
