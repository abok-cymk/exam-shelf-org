alter table papers add column if not exists series text;
update papers set series = 'Term 1 2027 practice set'
where grade = 'Grade 11';