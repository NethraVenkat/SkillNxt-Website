-- Supabase-only integration. Enable pg_cron, pg_net and Vault in the dashboard first.
-- Applying this migration prepares an INACTIVE job. It does not activate delivery.
begin;
create table skillnxt_private.notification_dispatcher (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into skillnxt_private.notification_dispatcher(singleton,enabled) values(true,false);
create table skillnxt_private.notification_dispatch_log (
  request_id bigint primary key, dispatched_at timestamptz not null default now()
);
alter table skillnxt_private.notification_dispatcher enable row level security;
alter table skillnxt_private.notification_dispatch_log enable row level security;
revoke all on skillnxt_private.notification_dispatcher,skillnxt_private.notification_dispatch_log
  from public,anon,authenticated,service_role;

create function skillnxt_private.dispatch_enquiry_notifications() returns bigint
language plpgsql security definer set search_path = '' as $$
declare worker_url text; bearer text; protection_bypass text; request_headers jsonb; request_id bigint;
begin
  if not exists(select 1 from skillnxt_private.notification_dispatcher where singleton and enabled)
    or not exists(select 1 from skillnxt_private.enquiry_notifications where state='pending'
      and next_attempt_at<=now() and (locked_until is null or locked_until<now())) then return null; end if;
  select decrypted_secret into worker_url from vault.decrypted_secrets where name='skillnxt_notification_worker_url';
  select decrypted_secret into bearer from vault.decrypted_secrets where name='skillnxt_notification_cron_secret';
  if worker_url is null or bearer is null then raise exception 'notification dispatcher is not configured'; end if;
  if worker_url !~ '^https://[a-zA-Z0-9.-]+/api/enquiry-notifications$' then raise exception 'invalid worker URL'; end if;
  -- Optional, administrator-approved access to a protected Preview deployment.
  -- Keep this project-wide automation secret in Vault, never in a URL/job command.
  select decrypted_secret into protection_bypass from vault.decrypted_secrets where name='skillnxt_notification_protection_bypass';
  request_headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||bearer);
  if nullif(protection_bypass,'') is not null then
    request_headers := request_headers || jsonb_build_object('x-vercel-protection-bypass',protection_bypass);
  end if;
  request_id := net.http_post(url:=worker_url,
    headers:=request_headers,
    body:='{}'::jsonb, timeout_milliseconds:=60000);
  insert into skillnxt_private.notification_dispatch_log(request_id) values(request_id);
  delete from skillnxt_private.notification_dispatch_log where dispatched_at<now()-interval '7 days';
  return request_id;
end $$;
revoke all on function skillnxt_private.dispatch_enquiry_notifications() from public,anon,authenticated,service_role;

-- Cron runs as the migration administrator, not an anonymous client or browser.
-- Use the extension API: hosted postgres need not have UPDATE on cron.job.
do $$
declare notification_job_id bigint;
begin
  notification_job_id := cron.schedule('skillnxt-enquiry-notifications','*/5 * * * *',
    'select skillnxt_private.dispatch_enquiry_notifications();');
  perform cron.alter_job(notification_job_id, active := false);
end $$;
commit;
