begin;
create function public.is_portfolio_owner() returns boolean language sql stable
security invoker set search_path = '' as $$ select private.is_owner() $$;
revoke all on function public.is_portfolio_owner() from public, anon;
grant execute on function public.is_portfolio_owner() to authenticated;
commit;
