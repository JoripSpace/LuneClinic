UPDATE forms SET title=replace(title,'루네','조립의원') WHERE slug='consultation';
UPDATE posts SET title=replace(title,'루네의 진료 공간','조립의원 진료 공간') WHERE board='clinic' AND slug='space';
