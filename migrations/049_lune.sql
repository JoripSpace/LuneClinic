CREATE INDEX idx_lune_public_posts ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
INSERT INTO boards(slug,name,default_sort,created_at,updated_at) VALUES
('events','이벤트','display_asc',unixepoch()*1000,unixepoch()*1000),
('treatments','시술 안내','display_asc',unixepoch()*1000,unixepoch()*1000),
('clinic','의료진 및 시설','display_asc',unixepoch()*1000,unixepoch()*1000),
('reviews','전후 사진 및 후기','display_asc',unixepoch()*1000,unixepoch()*1000);
WITH items(board,slug,category,title,excerpt,display_order) AS (VALUES
('events','first','첫 방문','첫 방문 수분 케어','아쿠아필과 진정 마스크를 한 번에 만나보세요.',1),
('events','winter','시즌 한정','겨울 탄력 프로그램','리프팅 상담부터 시술 후 보습 관리까지 함께합니다.',2),
('treatments','aqua','모공·결','아쿠아필','코와 턱 주변의 피지와 각질을 정돈합니다. | 1회 55,000원',1),
('treatments','toning','색소','피코 토닝','얼굴 전체와 국소 부위의 색소 고민을 상담합니다. | 1회 99,000원',2),
('treatments','lifting','탄력','초음파 리프팅','볼과 턱선의 탄력을 부위별로 살펴봅니다. | 300샷 220,000원',3),
('treatments','calm','수분·진정','수분 진정 관리','건조하고 예민한 피부를 위한 보습 관리입니다. | 1회 66,000원',4),
('clinic','doctor','대표원장','윤서하','피부가 유난히 예민했던 날, 평소 쓰는 화장품, 시술 후 바로 돌아가야 할 일상까지 듣습니다. 그날의 피부 상태와 일정에 맞춰 필요한 관리부터 안내합니다.',1),
('clinic','space','공간 소개','루네의 진료 공간','조용히 머무는 대기실에서 개별 상담실과 관리실까지, 다른 방문객과 동선이 겹치지 않도록 공간을 나누었습니다.',2),
('clinic','location','오시는 길','서울 강남구 도산대로 00, 3층','평일 10:00 – 19:00 / 토요일 10:00 – 15:00 / 일요일·공휴일 휴진',3))
INSERT INTO posts(board,slug,category,title,excerpt,display_order,body,published,status,created_at,updated_at)
SELECT board,slug,category,title,excerpt,display_order,excerpt,1,'published',unixepoch()*1000,unixepoch()*1000 FROM items;
