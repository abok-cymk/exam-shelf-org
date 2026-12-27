-- Before: any signed-in user could read every file, including unpublished papers
drop policy "signed-in read samples" on storage.objects;
create policy "read published samples" on storage.objects for select to authenticated
using (bucket_id = 'samples' and exists (
  select 1 from public.papers p where p.file_path = storage.objects.name and p.published));
