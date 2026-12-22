create policy published_blog_images on storage.objects for select to anon,authenticated
using(bucket_id='renditions' and name like 'blog/%' and exists(
select 1 from public.posts p where p.published and p.publish_at<=now() and
(p.cover='/media/' || storage.objects.name or (p.body->'images') ? storage.objects.name)
));
