-- Run once in the Supabase SQL editor as postgres. Do not put this key/schema in the browser.
begin;
create schema if not exists skillnxt_private;
revoke all on schema skillnxt_private from public, anon, authenticated;
create table skillnxt_private.enquiries (
  id uuid primary key,
  category text not null check (category in ('school','parent','other')),
  details jsonb not null check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);
create table skillnxt_private.enquiry_rate (
  key text not null, bucket timestamptz not null, attempts integer not null,
  primary key (key, bucket)
);
create table skillnxt_private.enquiry_notifications (
  id uuid primary key references skillnxt_private.enquiries(id),
  state text not null default 'pending' check (state in ('pending','sent','manual_review')),
  attempts integer not null default 0, first_attempt_at timestamptz,
  next_attempt_at timestamptz not null default now(),
  lease uuid, locked_until timestamptz, provider_id text, sent_at timestamptz
);
alter table skillnxt_private.enquiries enable row level security;
alter table skillnxt_private.enquiry_rate enable row level security;
alter table skillnxt_private.enquiry_notifications enable row level security;
revoke all on all tables in schema skillnxt_private from public, anon, authenticated, service_role;

create function public.consume_enquiry_rate(p_key text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare total integer;
begin
  if length(p_key) <> 64 then raise exception 'invalid rate key'; end if;
  delete from skillnxt_private.enquiry_rate where bucket < now() - interval '1 day';
  insert into skillnxt_private.enquiry_rate as rate (key,bucket,attempts)
    values (p_key,date_trunc('minute',now()),1)
    on conflict (key,bucket) do update set attempts=rate.attempts+1 returning attempts into total;
  return total <= 10;
end $$;

create function public.store_enquiry(p_details jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare enquiry_id uuid := (p_details->>'id')::uuid; existing jsonb;
begin
  if p_details->>'category' not in ('school','parent','other') or length(p_details->>'email') > 254
    or coalesce(p_details->>'name','') = '' or coalesce(p_details->>'email','') = ''
    or octet_length(p_details::text) > 12288 then raise exception 'invalid enquiry'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(enquiry_id::text,0));
  select details into existing from skillnxt_private.enquiries where id=enquiry_id;
  if found then return case when existing=p_details then 'duplicate' else 'conflict' end; end if;
  insert into skillnxt_private.enquiries(id,category,details) values(enquiry_id,p_details->>'category',p_details);
  insert into skillnxt_private.enquiry_notifications(id) values(enquiry_id);
  return 'created';
end $$;

create function public.claim_enquiry_notifications(p_id uuid default null)
returns table(id uuid, details jsonb, lease uuid)
language plpgsql security definer set search_path = '' as $$
begin
  -- Stop uncertain automatic delivery BEFORE Resend's 24-hour idempotency expiry.
  update skillnxt_private.enquiry_notifications n set state='manual_review'
    where n.state='pending' and (n.locked_until is null or n.locked_until < now())
      and (n.attempts >= 6 or n.first_attempt_at < now() - interval '22 hours');
  return query
    with candidates as (
      select n.id from skillnxt_private.enquiry_notifications n
      where n.state='pending' and (p_id is null or n.id=p_id)
        and n.next_attempt_at<=now() and (n.locked_until is null or n.locked_until<now())
      order by n.next_attempt_at limit 2 for update skip locked
    ), claimed as (
      update skillnxt_private.enquiry_notifications n set lease=gen_random_uuid(),
        locked_until=now()+interval '5 minutes', attempts=n.attempts+1,
        first_attempt_at=coalesce(n.first_attempt_at,now())
      from candidates c where n.id=c.id returning n.id,n.lease
    ) select c.id,e.details,c.lease from claimed c join skillnxt_private.enquiries e on e.id=c.id;
end $$;

create function public.finish_enquiry_notification(p_id uuid,p_lease uuid,p_provider_id text)
returns void language sql security definer set search_path = '' as $$
  update skillnxt_private.enquiry_notifications set
    state=case when p_provider_id is null then 'pending' else 'sent' end,
    provider_id=p_provider_id, sent_at=case when p_provider_id is null then null else now() end,
    locked_until=null, lease=null, next_attempt_at=now()+interval '15 minutes'
  where id=p_id and lease=p_lease and state='pending';
$$;
revoke all on function public.consume_enquiry_rate(text), public.store_enquiry(jsonb),
  public.claim_enquiry_notifications(uuid), public.finish_enquiry_notification(uuid,uuid,text)
  from public, anon, authenticated;
grant execute on function public.consume_enquiry_rate(text), public.store_enquiry(jsonb),
  public.claim_enquiry_notifications(uuid), public.finish_enquiry_notification(uuid,uuid,text)
  to service_role;
commit;
