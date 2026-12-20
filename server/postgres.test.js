import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { validateEnquiry } from './validation.js';

test('real PostgreSQL migration: permissions, all categories, idempotency, shared rate limit, durable outbox and leases',async t=>{
  const db=await PGlite.create();
  t.after(()=>db.close());
  await db.exec('create role anon; create role authenticated; create role service_role;');
  await db.exec(readFileSync(new URL('../supabase/migrations/202612200001_enquiries.sql',import.meta.url),'utf8'));
  const query=async(sql,args=[])=> (await db.query(sql,args)).rows;
  const scalar=async(sql,args=[])=>Object.values((await query(sql,args))[0])[0];
  const records=['school','parent','other'].map(category=>validateEnquiry({id:randomUUID(),category,name:'QA Example',email:'qa@example.org',phone:'+91 9876543210',city:'Example',school:'Example',role:'Principal',grades:'all',childGrade:'6',message:'QA test'}).values);
  await t.test('school, parent and other rows each atomically create a notification job',async()=>{
    for(const details of records)assert.equal(await scalar('select public.store_enquiry($1::jsonb)',[JSON.stringify(details)]),'created');
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),3);
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiry_notifications'),3);
  });
  await t.test('same ID with same details is duplicate; changed details conflict without another email',async()=>{
    assert.equal(await scalar('select public.store_enquiry($1::jsonb)',[JSON.stringify(records[0])]),'duplicate');
    assert.equal(await scalar('select public.store_enquiry($1::jsonb)',[JSON.stringify({...records[0],message:'changed'})]),'conflict');
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiry_notifications'),3);
  });
  await t.test('anonymous and authenticated roles have no RPC or table permissions',async()=>{
    for(const role of ['anon','authenticated']){
      assert.equal(await scalar("select has_function_privilege($1,'public.store_enquiry(jsonb)','execute')",[role]),false);
      assert.equal(await scalar("select has_table_privilege($1,'skillnxt_private.enquiries','select,insert,update,delete')",[role]),false);
      assert.equal(await scalar("select has_schema_privilege($1,'skillnxt_private','usage')",[role]),false);
    }
    assert.equal(await scalar("select has_function_privilege('service_role','public.store_enquiry(jsonb)','execute')"),true);
    assert.equal(await scalar("select bool_and(relrowsecurity) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='skillnxt_private' and c.relkind='r'"),true);
  });
  await t.test('rate is persisted across calls; attempt eleven is rejected',async()=>{
    for(let i=1;i<=11;i++)assert.equal(await scalar('select public.consume_enquiry_rate($1)',['a'.repeat(64)]),i<=10);
  });
  let jobs;
  await t.test('leased jobs cannot be claimed twice; wrong lease cannot finish a job',async()=>{
    jobs=await query('select * from public.claim_enquiry_notifications(null)');assert.equal(jobs.length,2);
    jobs.push(...await query('select * from public.claim_enquiry_notifications(null)'));assert.equal(jobs.length,3);
    assert.equal((await query('select * from public.claim_enquiry_notifications(null)')).length,0);
    await query('select public.finish_enquiry_notification($1,$2,$3)',[jobs[0].id,randomUUID(),'wrong']);
    assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[jobs[0].id]),'pending');
  });
  await t.test('successful email is marked sent, failed email remains queued and enquiry survives',async()=>{
    await query('select public.finish_enquiry_notification($1,$2,$3)',[jobs[0].id,jobs[0].lease,'test-provider-id']);
    await query('select public.finish_enquiry_notification($1,$2,null)',[jobs[1].id,jobs[1].lease]);
    assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[jobs[0].id]),'sent');
    assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[jobs[1].id]),'pending');
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),3);
    assert.equal((await query('select * from public.claim_enquiry_notifications($1)',[jobs[1].id])).length,0);
  });
  await t.test('expired leases recover; uncertain jobs outside retry window require manual review',async()=>{
    await query("update skillnxt_private.enquiry_notifications set locked_until=now()-interval '1 minute' where id=$1",[jobs[2].id]);
    const recovered=await query('select * from public.claim_enquiry_notifications($1)',[jobs[2].id]);assert.equal(recovered.length,1);assert.notEqual(recovered[0].lease,jobs[2].lease);
    await query("update skillnxt_private.enquiry_notifications set locked_until=null,first_attempt_at=now()-interval '23 hours',next_attempt_at=now() where id=$1",[jobs[2].id]);
    assert.equal((await query('select * from public.claim_enquiry_notifications($1)',[jobs[2].id])).length,0);
    assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[jobs[2].id]),'manual_review');
  });
  await t.test('scheduled dispatcher compiles, starts inactive and dispatches due jobs with Vault auth only after activation',async dispatcherTest=>{
    // Supabase extensions are account integrations. These isolated SQL substitutes
    // execute the migration/dispatcher without creating a live scheduler or HTTP call.
    await db.exec(`create schema cron; create schema vault; create schema net;
      create table cron.job(jobid bigserial primary key,jobname text unique,schedule text,command text,active boolean default true);
      create function cron.schedule(text,text,text) returns bigint language sql as 'insert into cron.job(jobname,schedule,command) values($1,$2,$3) returning jobid';
      create function cron.alter_job(job_id bigint,schedule text default null,command text default null,database text default null,username text default null,active boolean default null)
        returns void language sql security definer set search_path='' as 'update cron.job set active=coalesce($6,cron.job.active) where jobid=$1';
      create table vault.decrypted_secrets(name text primary key,decrypted_secret text);
      create table net.test_requests(id bigserial primary key,url text,headers jsonb,body jsonb,timeout_milliseconds integer);
      create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language sql as 'insert into net.test_requests(url,headers,body,timeout_milliseconds) values($1,$2,$3,$4) returning id';`);
    await db.exec(readFileSync(new URL('../supabase/migrations/202612200002_notification_dispatcher.sql',import.meta.url),'utf8'));
    assert.equal(await scalar("select active from cron.job where jobname='skillnxt-enquiry-notifications'"),false);
    assert.equal(await scalar("select schedule from cron.job where jobname='skillnxt-enquiry-notifications'"),'*/5 * * * *');
    assert.equal(await scalar('select skillnxt_private.dispatch_enquiry_notifications()'),null);
    await dispatcherTest.test('schedule/alter block works without direct cron.job UPDATE privileges',async()=>{
      await db.exec(`create role cron_client; grant usage on schema cron to cron_client;
        alter function cron.schedule(text,text,text) security definer;
        grant execute on function cron.schedule(text,text,text),cron.alter_job(bigint,text,text,text,text,boolean) to cron_client;`);
      assert.equal(await scalar("select has_table_privilege('cron_client','cron.job','update')"),false);
      await db.exec("delete from cron.job where jobname='skillnxt-enquiry-notifications';");
      const migration=readFileSync(new URL('../supabase/migrations/202612200002_notification_dispatcher.sql',import.meta.url),'utf8');
      assert.doesNotMatch(migration,/update\s+cron\.job/i);
      const block=migration.match(/do \$\$[\s\S]*?end \$\$;/)[0];
      await db.exec('begin; set local role cron_client;'+block+'commit;');
      assert.equal(await scalar("select active from cron.job where jobname='skillnxt-enquiry-notifications'"),false);
      assert.equal(await scalar('select enabled from skillnxt_private.notification_dispatcher'),false);
      const savedJob=await scalar("select jobid from cron.job where jobname='skillnxt-enquiry-notifications'");
      await assert.rejects(db.exec("begin; delete from cron.job where jobname='skillnxt-enquiry-notifications'; set local role cron_client;"+block.replace('end $$;',"raise exception 'simulated migration failure'; end $$;")+"commit;"),/simulated migration failure/);
      await db.exec('rollback;');
      assert.equal(await scalar("select jobid from cron.job where jobname='skillnxt-enquiry-notifications'"),savedJob);
      assert.equal(await scalar("select active from cron.job where jobname='skillnxt-enquiry-notifications'"),false);
    });
    await query("update skillnxt_private.enquiry_notifications set next_attempt_at=now() where id=$1",[jobs[1].id]);
    await db.exec('update skillnxt_private.notification_dispatcher set enabled=true;');
    await assert.rejects(query('select skillnxt_private.dispatch_enquiry_notifications()'),/not configured/);
    await db.exec("insert into vault.decrypted_secrets values ('skillnxt_notification_worker_url','https://qa.invalid/api/enquiry-notifications'),('skillnxt_notification_cron_secret','test-only');");
    assert.equal(await scalar('select skillnxt_private.dispatch_enquiry_notifications()'),1);
    const sent=(await query('select * from net.test_requests'))[0];assert.equal(sent.headers.Authorization,'Bearer test-only');assert.equal(sent.timeout_milliseconds,60000);assert.deepEqual(sent.body,{});
    assert.equal(sent.headers['x-vercel-protection-bypass'],undefined);
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.notification_dispatch_log'),1);
    assert.equal(await scalar("select has_function_privilege('anon','skillnxt_private.dispatch_enquiry_notifications()','execute')"),false);
    await db.exec("insert into vault.decrypted_secrets values ('skillnxt_notification_protection_bypass','isolated-test-only');");
    assert.equal(await scalar('select skillnxt_private.dispatch_enquiry_notifications()'),2);
    assert.equal((await query('select headers from net.test_requests where id=2'))[0].headers['x-vercel-protection-bypass'],'isolated-test-only');
    await db.exec('update skillnxt_private.notification_dispatcher set enabled=false;');
    assert.equal(await scalar('select skillnxt_private.dispatch_enquiry_notifications()'),null);
    assert.equal(await scalar('select count(*)::integer from net.test_requests'),2);
  });
  await t.test('retention tool defaults to dry run, rejects future dates and deletes only approved older records',async()=>{
    await db.exec(readFileSync(new URL('../supabase/retention.sql',import.meta.url),'utf8'));
    await query("update skillnxt_private.enquiries set created_at=now()-interval '1 year' where id=$1",[records[0].id]);
    const cutoff=new Date(Date.now()-90*86400000).toISOString();
    assert.equal(await scalar('select skillnxt_private.purge_enquiries($1)',[cutoff]),1);
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),3);
    assert.equal(await scalar("select has_function_privilege('service_role','skillnxt_private.purge_enquiries(timestamptz,boolean)','execute')"),false);
    await assert.rejects(query("select skillnxt_private.purge_enquiries(now()+interval '1 day')"),/approved past cutoff/);
    assert.equal(await scalar('select skillnxt_private.purge_enquiries($1,true)',[cutoff]),1);
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),2);
    assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiry_notifications'),2);
  });
});
