-- Optional administrator-only retention tool. Creating it does not delete anything.
-- Review the retention cutoff with the data owner. Default invocation is a dry run.
create or replace function skillnxt_private.purge_enquiries(p_before timestamptz,p_execute boolean default false)
returns bigint language plpgsql security definer set search_path = '' as $$
declare affected bigint;
begin
  if p_before is null or p_before>=now() then raise exception 'choose an approved past cutoff'; end if;
  select count(*) into affected from skillnxt_private.enquiries where created_at<p_before;
  if p_execute then
    delete from skillnxt_private.enquiry_notifications n using skillnxt_private.enquiries e
      where n.id=e.id and e.created_at<p_before;
    delete from skillnxt_private.enquiries where created_at<p_before;
  end if;
  return affected;
end $$;
revoke all on function skillnxt_private.purge_enquiries(timestamptz,boolean)
  from public,anon,authenticated,service_role;
-- Administrator dry run example, with an OWNER-APPROVED date substituted:
-- select skillnxt_private.purge_enquiries('YYYY-MM-DDT00:00:00Z'::timestamptz);
-- Execution requires a separate explicit approval; true deletes matching records/outbox.
-- select skillnxt_private.purge_enquiries('YYYY-MM-DDT00:00:00Z'::timestamptz,true);
