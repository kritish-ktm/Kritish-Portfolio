create policy published_screenshots on storage.objects for select to anon, authenticated
using (bucket_id='renditions' and name like 'projects/%'
 and exists (select 1 from public.projects p where p.published and p.screenshot=storage.objects.name));
create function public.reorder_projects(ids uuid[]) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not private.is_owner() then raise exception 'Owner required'; end if;
 if cardinality(ids) is distinct from (select count(*) from public.projects) then raise exception 'Project list changed'; end if;
 update public.projects p set position = x.n from unnest(ids) with ordinality as x(id,n) where p.id=x.id;
 if (select count(distinct id) from public.projects where id=any(ids)) <> cardinality(ids) then raise exception 'Invalid IDs'; end if;
end $$;
revoke all on function public.reorder_projects(uuid[]) from public,anon;
grant execute on function public.reorder_projects(uuid[]) to authenticated;
