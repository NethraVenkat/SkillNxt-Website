-- Additive correction only. Does not activate sending or scheduling.
-- CREATE OR REPLACE preserves ownership and existing execution ACLs.
begin;
do $$
begin
  if to_regprocedure('public.claim_enquiry_notifications(uuid)') is null then
    raise exception 'Migration 001 claim function must already exist';
  end if;
end $$;
create or replace function public.claim_enquiry_notifications(p_id uuid default null)
returns table(id uuid, details jsonb, lease uuid)
language plpgsql security definer set search_path = '' as $$
begin
  -- Stop uncertain automatic delivery BEFORE Resend's 24-hour idempotency expiry.
  update skillnxt_private.enquiry_notifications n set state='manual_review'
    where n.state='pending' and (p_id is null or n.id=p_id)
      and (n.locked_until is null or n.locked_until < now())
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

commit;
