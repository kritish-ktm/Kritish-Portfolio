begin;
create table private.submission_config(singleton boolean primary key default true check(singleton), digest text not null);
create table private.submission_limits(client text primary key, started timestamptz not null default now(), hits integer not null default 1);
alter table private.submission_config enable row level security;
alter table private.submission_limits enable row level security;
revoke all on private.submission_config,private.submission_limits from public,anon,authenticated;
insert into private.submission_config(digest) values ('REPLACE_WITH_SHA256_HEX');
create function private.receive_submission(token text,client_key text,payload jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
if not exists(select from private.submission_config where digest=encode(sha256(convert_to(token,'UTF8')),'hex')) then raise exception 'Forbidden';end if;
delete from private.submission_limits where started<now()-interval '10 minutes';
insert into private.submission_limits as l(client) values(client_key) on conflict(client) do update set hits=l.hits+1 returning hits into n;
if n>4 then return false;end if;
if payload->>'post' is null then
insert into public.messages(name,email,subject,message) values(payload->>'name',payload->>'email',payload->>'subject',payload->>'message');
else
insert into public.comments(post_id,name,message,approved) select id,payload->>'name',payload->>'message',false from public.posts where id=(payload->>'post')::uuid and published and publish_at<=now();
if not found then raise exception 'Missing post';end if;
end if;
return true;
end $$;
create function public.receive_submission(token text,client_key text,payload jsonb) returns boolean language sql security invoker set search_path='' as $$ select private.receive_submission(token,client_key,payload) $$;
revoke all on function private.receive_submission(text,text,jsonb), public.receive_submission(text,text,jsonb) from public,authenticated;
grant usage on schema private to anon;
grant execute on function private.receive_submission(text,text,jsonb), public.receive_submission(text,text,jsonb) to anon;
commit;
