create table papers (
  id uuid primary key default gen_random_uuid(),
  title text not null, grade text not null, subject text not null,
  preview text not null, file_path text not null,
  published boolean not null default false
);
create table downloads (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  paper_id uuid not null references papers,
  created_at timestamptz not null default now()
);
alter table papers enable row level security;
alter table downloads enable row level security;
grant select on papers to anon, authenticated;
grant select, insert on downloads to authenticated;
create policy "read published" on papers for select using (published);
create policy "add own" on downloads for insert to authenticated with check (user_id = auth.uid());
create policy "see own" on downloads for select to authenticated using (user_id = auth.uid());
insert into storage.buckets (id, name, public) values ('samples', 'samples', false);
create policy "signed-in read samples" on storage.objects for select to authenticated using (bucket_id = 'samples');
