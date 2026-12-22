-- Run once in Portfolio after verifying this user in Authentication.
do $$
declare owner_id uuid;
begin
  select id into strict owner_id from auth.users
    where lower(email)='kritishupadhyaya@gmail.com'
    and email_confirmed_at is not null and deleted_at is null and not is_anonymous;
  insert into private.owner(user_id) values (owner_id);
end $$;
