alter table public.repair_evidence
  add column if not exists notes text
    check (notes is null or char_length(notes) <= 1000);

create table public.report_reviews (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete restrict,
  incident_id uuid not null references public.incidents (id) on delete restrict,
  reviewer_id uuid not null references auth.users (id) on delete restrict,
  decision text not null check (decision in ('approve', 'reject')),
  reason text not null check (char_length(reason) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index report_reviews_incident_created_at_idx
  on public.report_reviews (incident_id, created_at desc);

alter table public.report_reviews enable row level security;
revoke all on public.report_reviews from anon, authenticated;
grant select on public.report_reviews to authenticated;

create policy "Reviewers can read report review history"
  on public.report_reviews
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer');

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'repair-evidence',
  'repair-evidence',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Workers upload their own private repair evidence"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'repair-evidence'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'worker'
    and name ~ (
      '^repairs/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/'
      || (select auth.uid())::text
      || '/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/evidence$'
    )
  );

create policy "Workers and reviewers read authorized repair evidence"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'repair-evidence'
    and (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer'
      or (
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'worker'
        and (storage.foldername(name))[3] = (select auth.uid())::text
      )
    )
  );

create policy "Workers remove only unsubmitted repair evidence"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'repair-evidence'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'worker'
    and (storage.foldername(name))[3] = (select auth.uid())::text
    and not exists (
      select 1
      from public.repair_evidence re
      where re.evidence_bucket = 'repair-evidence'
        and re.evidence_path = name
    )
  );

create policy "Reviewers read private citizen report evidence"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'report-photos'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer'
  );

create or replace function public.review_citizen_report(
  p_report_id uuid,
  p_decision text,
  p_reason text
)
returns table (
  incident_id uuid,
  tracking_id text,
  status text,
  decision text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_report public.reports%rowtype;
  v_incident public.incidents%rowtype;
  v_next_status text;
begin
  if v_user_id is null
    or (auth.jwt() -> 'app_metadata' ->> 'role') <> 'reviewer' then
    raise exception 'reviewer authorization required';
  end if;

  if p_decision not in ('approve', 'reject') then
    raise exception 'invalid report review decision';
  end if;

  if p_reason is null
    or pg_catalog.char_length(pg_catalog.btrim(p_reason)) not between 1 and 1000 then
    raise exception 'a review reason of 1 to 1000 characters is required';
  end if;

  select *
  into v_report
  from public.reports r
  where r.id = p_report_id;

  if not found then
    raise exception 'citizen report not found';
  end if;

  select *
  into v_incident
  from public.incidents i
  where i.id = v_report.incident_id
  for update;

  if not found or v_incident.status <> 'NEEDS_REVIEW' then
    raise exception 'citizen report is not awaiting review';
  end if;

  v_next_status := case p_decision
    when 'approve' then 'OPEN'
    else 'REJECTED'
  end;

  insert into public.report_reviews (
    report_id,
    incident_id,
    reviewer_id,
    decision,
    reason
  )
  values (
    p_report_id,
    v_incident.id,
    v_user_id,
    p_decision,
    pg_catalog.btrim(p_reason)
  );

  update public.incidents
  set status = v_next_status, updated_at = pg_catalog.now()
  where id = v_incident.id;

  insert into public.incident_history (
    incident_id,
    actor_id,
    actor_type,
    event_type,
    previous_status,
    new_status
  )
  values (
    v_incident.id,
    v_user_id,
    'user',
    case p_decision
      when 'approve' then 'citizen_report_approved'
      else 'citizen_report_rejected'
    end,
    v_incident.status,
    v_next_status
  );

  return query
    select v_incident.id, v_incident.tracking_id, v_next_status, p_decision;
end;
$$;

create or replace function public.submit_repair_evidence_with_notes(
  p_incident_id uuid,
  p_submission_key uuid,
  p_evidence_path text,
  p_latitude double precision,
  p_longitude double precision,
  p_notes text
)
returns table (
  repair_evidence_id uuid,
  incident_id uuid,
  tracking_id text,
  status text,
  created_at timestamptz,
  duplicate_submission boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_result record;
begin
  if v_user_id is null
    or (auth.jwt() -> 'app_metadata' ->> 'role') <> 'worker' then
    raise exception 'worker authorization required';
  end if;

  if p_notes is not null and pg_catalog.char_length(p_notes) > 1000 then
    raise exception 'repair notes are too long';
  end if;

  select *
  into v_result
  from public.submit_repair_evidence(
    p_incident_id,
    p_submission_key,
    p_evidence_path,
    p_latitude,
    p_longitude
  );

  if not v_result.duplicate_submission then
    update public.repair_evidence
    set notes = nullif(pg_catalog.btrim(p_notes), '')
    where id = v_result.repair_evidence_id
      and submitter_id = v_user_id;
  elsif not exists (
    select 1
    from public.repair_evidence re
    where re.id = v_result.repair_evidence_id
      and re.incident_id = p_incident_id
      and re.submitter_id = v_user_id
      and re.evidence_path = p_evidence_path
  ) then
    raise exception 'submission key was already used for a different repair';
  end if;

  return query
    select
      v_result.repair_evidence_id,
      v_result.incident_id,
      v_result.tracking_id,
      v_result.status,
      v_result.created_at,
      v_result.duplicate_submission;
end;
$$;

revoke all on function public.submit_repair_evidence_with_notes(
  uuid, uuid, text, double precision, double precision, text
) from public, anon, authenticated;
grant execute on function public.submit_repair_evidence_with_notes(
  uuid, uuid, text, double precision, double precision, text
) to authenticated;

revoke all on function public.submit_repair_evidence(
  uuid, uuid, text, double precision, double precision
) from public, anon, authenticated;
grant execute on function public.submit_repair_evidence(
  uuid, uuid, text, double precision, double precision
) to authenticated;

revoke all on function public.review_repair_evidence(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.review_repair_evidence(uuid, text, text)
  to authenticated;

revoke all on function public.review_citizen_report(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.review_citizen_report(uuid, text, text)
  to authenticated;
