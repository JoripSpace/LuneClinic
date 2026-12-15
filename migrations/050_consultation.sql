CREATE INDEX idx_lune_consultations ON form_submissions(form_id,created_at DESC,id DESC);
INSERT INTO forms(id,slug,title,kind,fields_json,created_at,updated_at)
VALUES('consultation','consultation','루네 상담 신청','consultation','[{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"연락처","type":"tel","required":true},{"key":"interest","label":"관심 분야","type":"select","required":true,"options":["모공·결","색소","탄력","수분·진정","기타"]}]',unixepoch()*1000,unixepoch()*1000);
