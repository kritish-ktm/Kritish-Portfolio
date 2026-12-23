-- Requires the existing private.submission_config from submissions.sql.
begin;
create table private.admin_devices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  fingerprint text unique not null,
  label text not null,
  approved_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '90 days'
);
create table private.admin_sessions (
  sid uuid primary key references auth.sessions on delete cascade,
  device_id uuid not null references private.admin_devices on delete cascade
);
create table private.device_requests (
  sid uuid primary key references auth.sessions on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  fingerprint text not null,
  label text not null,
  ticket text unique,
  code_hash text,
  requested timestamptz not null default now(),
  attempts int not null default 0
);
create table private.device_limits (
  owner_id uuid primary key references auth.users on delete cascade,
  started timestamptz not null default now(),
  latest timestamptz not null default now(),
  hits int not null default 1
);
alter table private.admin_devices enable row level security;
alter table private.admin_sessions enable row level security;
alter table private.device_requests enable row level security;
alter table private.device_limits enable row level security;
revoke all on private.admin_devices,private.admin_sessions,private.device_requests,private.device_limits from public,anon,authenticated;

-- The existing policies for content, messages and both storage buckets use this function.
create or replace function private.is_owner() returns boolean language sql stable security definer
set search_path = '' as $$
 select coalesce(auth.jwt()->>'aal'='aal2',false) and exists (
   select 1 from private.owner o join private.admin_devices d on d.owner_id=o.user_id
   join private.admin_sessions b on b.device_id=d.id
   join auth.sessions s on s.id=b.sid and s.user_id=o.user_id
   where o.user_id=auth.uid() and b.sid=(auth.jwt()->>'session_id')::uuid
   and d.expires_at>now() and s.aal::text='aal2' and (s.not_after is null or s.not_after>now())
 )
$$;

create function private.admin_device(op text, device text, arg text, label text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 session_key uuid:=(auth.jwt()->>'session_id')::uuid;
 fp text:=encode(sha256(convert_to(device,'UTF8')),'hex');
 known uuid;
 pending private.device_requests;
begin
 if not exists(select 1 from private.owner o join auth.sessions s on s.user_id=o.user_id
    where o.user_id=uid and s.id=session_key and (s.not_after is null or s.not_after>now())) then
   return '"denied"';
 end if;
 if device is null or device !~ '^[a-f0-9]{64}$' then return '"unknown"'; end if;
 select id into known from private.admin_devices where owner_id=uid and fingerprint=fp and expires_at>now();
 if op='status' then
   if known is null then
     if exists(select from private.device_requests where sid=session_key and fingerprint=fp and code_hash is not null and attempts<5 and requested>now()-interval '10 minutes') then return '"pending"';end if;
     return '"unknown"';
   end if;
   if private.is_owner() and exists(select from private.admin_sessions where sid=session_key and device_id=known) then return '"active"';end if;
   return '"trusted"';
 end if;
 if op='request' and known is null and arg ~ '^[a-f0-9]{64}$' and length(label) between 1 and 60 then
   insert into private.device_limits as l(owner_id) values(uid)
   on conflict(owner_id) do update set latest=now(),
    hits=case when l.started<now()-interval '1 hour' then 1 else l.hits+1 end,
    started=case when l.started<now()-interval '1 hour' then now() else l.started end
    where l.latest<now()-interval '1 minute' and (l.hits<6 or l.started<now()-interval '1 hour');
   if not found then return '"limited"';end if;
   delete from private.device_requests where sid=session_key or requested<=now()-interval '10 minutes';
   insert into private.device_requests(sid,owner_id,fingerprint,label,ticket)
     values(session_key,uid,fp,label,encode(sha256(convert_to(arg,'UTF8')),'hex'));
   return '"requested"';
 end if;
 if op='approve' and arg ~ '^[0-9]{8}$' then
   update private.device_requests set attempts=attempts+1
     where sid=session_key and owner_id=uid and fingerprint=fp and attempts<5
     and requested>now()-interval '10 minutes' and code_hash is not null returning * into pending;
   if not found or pending.code_hash<>encode(sha256(convert_to(fp||arg,'UTF8')),'hex') then return '"invalid"';end if;
   delete from private.device_requests where sid=session_key;
   delete from private.admin_devices where owner_id=uid and expires_at<=now();
   insert into private.admin_devices(owner_id,fingerprint,label) values(uid,fp,pending.label);
   return '"trusted"';
 end if;
 if known is null then return '"denied"';end if;
 if op='activate' and auth.jwt()->>'aal'='aal2' and exists(
   select from auth.sessions where id=session_key and user_id=uid and aal::text='aal2') then
   insert into private.admin_sessions(sid,device_id) values(session_key,known) on conflict(sid) do nothing;
   if exists(select from private.admin_sessions where sid=session_key and device_id=known) then return '"active"'; end if;
 end if;
 if not private.is_owner() or not exists(select from private.admin_sessions where sid=session_key and device_id=known) then return '"denied"'; end if;
 if op='list' then
   return (select jsonb_agg(jsonb_build_object('id',d.id,'label',d.label,'approved',d.approved_at,'expires',d.expires_at,'current',d.id=known) order by d.approved_at desc)
    from private.admin_devices d where d.owner_id=uid and d.expires_at>now());
 elsif op='revoke' then
   delete from private.admin_devices where id=arg::uuid and owner_id=uid;
   return '"revoked"';
 end if;
 return '"denied"';
end $$;

-- Only the mail service can set a code, once per short-lived owner request.
create function private.issue_device_code(ticket_value text,code_value text,token text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if code_value is null or code_value !~ '^[0-9]{8}$' or not exists(
   select from private.submission_config where digest=encode(sha256(convert_to(token,'UTF8')),'hex')
 ) then return false; end if;
 update private.device_requests set ticket=null,code_hash=encode(sha256(convert_to(fingerprint||code_value,'UTF8')),'hex')
 where ticket=encode(sha256(convert_to(ticket_value,'UTF8')),'hex') and requested>now()-interval '90 seconds';
 return found;
end $$;
create function public.admin_device(op text,device text,arg text default '',label text default '')
returns jsonb language sql security invoker set search_path='' as $$select private.admin_device(op,device,arg,label)$$;
create function public.issue_device_code(ticket_value text,code_value text,token text)
returns boolean language sql security invoker set search_path='' as $$select private.issue_device_code(ticket_value,code_value,token)$$;
revoke all on function private.admin_device(text,text,text,text),public.admin_device(text,text,text,text) from public,anon,authenticated;
grant execute on function private.admin_device(text,text,text,text),public.admin_device(text,text,text,text) to authenticated;
revoke all on function private.issue_device_code(text,text,text),public.issue_device_code(text,text,text) from public,anon,authenticated;
grant execute on function private.issue_device_code(text,text,text),public.issue_device_code(text,text,text) to anon;
commit;
