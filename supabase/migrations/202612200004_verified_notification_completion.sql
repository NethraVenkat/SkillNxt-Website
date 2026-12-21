-- Verified completion and write-ahead quarantine. No records or schedules changed.
begin;
do $$
begin
  if to_regprocedure('public.finish_enquiry_notification(uuid,uuid,text)') is null then
    raise exception 'Migration 001 completion function must already exist';
  end if;
end $$;

create or replace function public.finish_enquiry_notification(p_id uuid,p_lease uuid,p_provider_id text)
returns void language plpgsql security definer set search_path = '' as $$
declare affected integer;
begin
  update skillnxt_private.enquiry_notifications set
    state=case when p_provider_id is null then 'pending' else 'sent' end,
    provider_id=p_provider_id, sent_at=case when p_provider_id is null then null else now() end,
    locked_until=null, lease=null, next_attempt_at=now()+interval '15 minutes'
  where id=p_id and lease=p_lease and locked_until>now()
    and state in ('pending','manual_review');
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'notification completion not verified'; end if;
  if not exists (
    select 1 from skillnxt_private.enquiry_notifications n
    where n.id=p_id and n.lease is null and n.locked_until is null
      and n.provider_id is not distinct from p_provider_id
      and ((p_provider_id is null and n.state='pending' and n.sent_at is null)
        or (p_provider_id is not null and n.state='sent' and n.sent_at is not null))
  ) then raise exception 'notification completion not verified'; end if;
end $$;

-- Must commit successfully BEFORE any external send. A crash, timeout, parsing
-- failure or completion failure leaves manual_review, which claim RPCs exclude.
create function public.begin_enquiry_notification_delivery(p_id uuid,p_lease uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare affected integer;
begin
  update skillnxt_private.enquiry_notifications set state='manual_review'
  where id=p_id and lease=p_lease and state='pending' and locked_until>now();
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'notification delivery checkpoint not verified'; end if;
  return true;
end $$;
revoke all on function public.begin_enquiry_notification_delivery(uuid,uuid)
  from public,anon,authenticated;
grant execute on function public.begin_enquiry_notification_delivery(uuid,uuid) to service_role;
commit;
