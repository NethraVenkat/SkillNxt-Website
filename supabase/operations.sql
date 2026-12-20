-- Run these SELECTs as an authorised Supabase administrator. No enquiry bodies/secrets are selected.
select state,count(*) as jobs,min(next_attempt_at) as oldest_due
from skillnxt_private.enquiry_notifications group by state;

select jobname,schedule,active from cron.job where jobname='skillnxt-enquiry-notifications';
select start_time,end_time,status,return_message from cron.job_run_details
where jobid=(select jobid from cron.job where jobname='skillnxt-enquiry-notifications')
order by start_time desc limit 20;

-- pg_net response retention is provider-configured; run during the approved retry test.
select d.dispatched_at,r.status_code,r.timed_out,r.error_msg
from skillnxt_private.notification_dispatch_log d
left join net._http_response r on r.id=d.request_id
order by d.dispatched_at desc limit 20;

-- ACTIVATION: execute only after explicit owner approval of staging results/configuration.
-- update skillnxt_private.notification_dispatcher set enabled=true where singleton;
-- select cron.alter_job(jobid, active := true) from cron.job where jobname='skillnxt-enquiry-notifications';

-- PAUSE: execute before rollback or if delivery must stop.
-- select cron.alter_job(jobid, active := false) from cron.job where jobname='skillnxt-enquiry-notifications';
-- update skillnxt_private.notification_dispatcher set enabled=false where singleton;

-- RETENTION: owner must choose/approve the duration; no speculative automatic purge is installed.
-- Export/backup and confirm legal/business retention before deleting enquiry/outbox rows.
