create policy public_card_photo on storage.objects for select to anon,authenticated
using(bucket_id='renditions' and name like 'blog/%' and exists(
select 1 from public.sections where slug='card' and content->>'photo'='/media/' || storage.objects.name
));
