create function public.marketplace_registration_ai_claim(p_company uuid, p_ean text, p_profile text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  job public.marketplace_registration_ai;
  today date := (now() at time zone 'UTC')::date;
  attempts integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_company::text, 0));
  select * into job from public.marketplace_registration_ai where empresa_id=p_company and ean=p_ean;
  if job.result->>'profile'=p_profile and job.claimed_at > now() - interval '30 days' then
    return jsonb_build_object('status','cached','result',job.result);
  end if;
  if job.result is null and job.claimed_at > now() - interval '10 minutes' then
    return jsonb_build_object('status','busy');
  end if;
  insert into public.marketplace_registration_ai_daily (empresa_id,day_utc) values(p_company,today) on conflict do nothing;
  update public.marketplace_registration_ai_daily set calls=calls+1
    where empresa_id=p_company and day_utc=today and calls<10 returning calls into attempts;
  if attempts is null then
    return jsonb_build_object('status','limited');
  end if;
  insert into public.marketplace_registration_ai(empresa_id,ean) values(p_company,p_ean)
    on conflict (empresa_id,ean) do update set claimed_at=now(), job_id=gen_random_uuid(), result=null
    returning * into job;
  return jsonb_build_object('status','claimed','jobId',job.job_id);
end;
$$;
revoke execute on function public.marketplace_registration_ai_claim(uuid,text,text) from public, anon, authenticated;
grant execute on function public.marketplace_registration_ai_claim(uuid,text,text) to service_role;
