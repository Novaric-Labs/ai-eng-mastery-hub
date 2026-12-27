-- Redeem hardening. Safe to re-run, and safe before or after the app deploy.
--
-- 1. Ended access stays ended. Re-entering a code you had already used set
--    active = true again, so anyone whose access was revoked could restore it.
--    Re-entry now only reports the current state: 'ok' or 'revoked'. It also
--    doesn't recreate a deleted row, because the redemption and the entitlement
--    are written in one transaction, so a missing row means someone removed it.
--    A different, unused code still grants access.
-- 2. At most 10 failed tries an hour per account ('too_many_attempts').

create table if not exists public.code_attempts (
  id           bigserial primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index if not exists code_attempts_user_time
  on public.code_attempts (user_id, attempted_at desc);

-- Only the function below touches this table: RLS with no policies, no grants.
alter table public.code_attempts enable row level security;
revoke all on table public.code_attempts from public, anon, authenticated;
revoke all on sequence public.code_attempts_id_seq from public, anon, authenticated;

create or replace function public.redeem_access_code(p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.access_codes;
  v_problem text;
begin
  if v_uid is null then return 'not_authenticated'; end if;

  -- One attempt at a time per user, so a parallel burst can't slip past the cap.
  perform pg_advisory_xact_lock(hashtext('redeem:' || v_uid::text));

  delete from public.code_attempts
    where user_id = v_uid and attempted_at < now() - interval '1 hour';
  if (select count(*) from public.code_attempts where user_id = v_uid) >= 10 then
    return 'too_many_attempts';
  end if;

  select * into v_row from public.access_codes where code = p_code for update;

  if exists (select 1 from public.code_redemptions where code = p_code and user_id = v_uid) then
    return case when exists (
      select 1 from public.entitlements
      where user_id = v_uid and course_id = v_row.course_id and active
    ) then 'ok' else 'revoked' end;
  end if;

  v_problem := case
    when v_row.code is null then 'invalid'
    when v_row.expires_at < now() then 'expired'
    when v_row.redeemed_count >= v_row.max_redemptions then 'exhausted'
  end;
  if v_problem is not null then
    insert into public.code_attempts (user_id) values (v_uid);
    return v_problem;
  end if;

  update public.access_codes set redeemed_count = redeemed_count + 1 where code = p_code;
  insert into public.code_redemptions (code, user_id) values (p_code, v_uid);
  insert into public.entitlements (user_id, course_id, active, source, note)
    values (v_uid, v_row.course_id, true, 'code', 'code:'||p_code)
    on conflict (user_id, course_id) do update set active = true, source = 'code';
  return 'ok';
end;
$$;

revoke all on function public.redeem_access_code(text) from public, anon;
grant execute on function public.redeem_access_code(text) to authenticated;
