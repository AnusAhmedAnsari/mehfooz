create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  tracking_id text not null unique default (
    'MHF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  ),
  status text not null default 'NEEDS_REVIEW'
    check (status in (
      'NEEDS_REVIEW',
      'OPEN',
      'COMPLAINT_PENDING',
      'COMPLAINT_SUBMITTED',
      'REPAIR_PENDING',
      'RESOLVED',
      'REOPENED',
      'REJECTED'
    )),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  ai_service_status text not null default 'pending'
    check (ai_service_status in ('pending', 'success', 'unavailable', 'invalid_response')),
  ai_classification text
    check (ai_classification is null or ai_classification in ('likely_hazard', 'uncertain', 'unlikely')),
  ai_confidence numeric(5, 4)
    check (ai_confidence is null or ai_confidence between 0 and 1),
  ai_reason text,
  ai_model text,
  ai_assessed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index incidents_status_created_at_idx
  on public.incidents (status, created_at desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete restrict,
  submission_key uuid not null unique,
  evidence_bucket text not null default 'report-photos'
    check (evidence_bucket = 'report-photos'),
  evidence_path text not null unique,
  description text
    check (description is null or char_length(description) <= 500),
  created_at timestamptz not null default now()
);

create index reports_incident_created_at_idx
  on public.reports (incident_id, created_at desc);

create table public.incident_history (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete restrict,
  actor_id uuid references auth.users (id) on delete set null,
  actor_type text not null check (actor_type in ('system', 'user')),
  event_type text not null,
  previous_status text,
  new_status text,
  created_at timestamptz not null default now()
);

create index incident_history_incident_created_at_idx
  on public.incident_history (incident_id, created_at desc);

create table public.repair_evidence (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete restrict,
  submitter_id uuid not null references auth.users (id) on delete restrict,
  submission_key uuid not null unique,
  evidence_bucket text not null default 'repair-evidence'
    check (evidence_bucket = 'repair-evidence'),
  evidence_path text not null unique,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  check (
    (latitude is null and longitude is null)
    or (
      latitude between -90 and 90
      and longitude between -180 and 180
    )
  )
);

create index repair_evidence_incident_created_at_idx
  on public.repair_evidence (incident_id, created_at desc);

create table public.repair_reviews (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete restrict,
  repair_evidence_id uuid not null references public.repair_evidence (id) on delete restrict,
  reviewer_id uuid not null references auth.users (id) on delete restrict,
  decision text not null check (decision in ('approve', 'reject', 'request_more')),
  reason text not null check (char_length(reason) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index repair_reviews_incident_created_at_idx
  on public.repair_reviews (incident_id, created_at desc);

alter table public.incidents enable row level security;
alter table public.reports enable row level security;
alter table public.incident_history enable row level security;
alter table public.repair_evidence enable row level security;
alter table public.repair_reviews enable row level security;

revoke all on public.incidents from anon, authenticated;
grant select on public.incidents to anon, authenticated;

create policy "Public incident summaries are readable"
  on public.incidents
  for select
  to anon, authenticated
  using (true);

revoke all on public.reports from anon, authenticated;
revoke all on public.incident_history from anon, authenticated;
revoke all on public.repair_evidence from anon, authenticated;
revoke all on public.repair_reviews from anon, authenticated;
grant select on public.reports to authenticated;
grant select on public.incident_history to authenticated;
grant select on public.repair_evidence to authenticated;
grant select on public.repair_reviews to authenticated;

create policy "Reviewers can read report metadata"
  on public.reports
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer');

create policy "Reviewers can read incident history"
  on public.incident_history
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer');

create policy "Submitters and reviewers can read repair evidence metadata"
  on public.repair_evidence
  for select
  to authenticated
  using (
    submitter_id = (select auth.uid())
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer'
  );

create policy "Reviewers can read repair decisions"
  on public.repair_reviews
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'reviewer');

create or replace function public.submit_repair_evidence(
  p_incident_id uuid,
  p_submission_key uuid,
  p_evidence_path text,
  p_latitude double precision,
  p_longitude double precision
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
  v_incident public.incidents%rowtype;
  v_evidence public.repair_evidence%rowtype;
begin
  if v_user_id is null
    or (auth.jwt() -> 'app_metadata' ->> 'role') <> 'worker' then
    raise exception 'worker authorization required';
  end if;

  if (p_latitude is null) <> (p_longitude is null)
    or (p_latitude is not null and (p_latitude < -90 or p_latitude > 90))
    or (p_longitude is not null and (p_longitude < -180 or p_longitude > 180)) then
    raise exception 'invalid repair location';
  end if;

  if p_evidence_path is distinct from (
    'repairs/' || p_incident_id::text || '/' || v_user_id::text ||
    '/' || p_submission_key::text || '/evidence'
  ) then
    raise exception 'invalid repair evidence path';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_submission_key::text, 0)
  );

  return query
    select
      re.id,
      i.id,
      i.tracking_id,
      i.status,
      re.created_at,
      true
    from public.repair_evidence re
    join public.incidents i on i.id = re.incident_id
    where re.submission_key = p_submission_key
      and re.submitter_id = v_user_id;

  if found then
    return;
  end if;

  select *
  into v_incident
  from public.incidents i
  where i.id = p_incident_id
  for update;

  if not found or v_incident.status not in ('OPEN', 'COMPLAINT_SUBMITTED', 'REPAIR_PENDING') then
    raise exception 'incident is not eligible for repair evidence';
  end if;

  if not exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'repair-evidence'
      and o.name = p_evidence_path
  ) then
    raise exception 'repair evidence was not uploaded';
  end if;

  insert into public.repair_evidence (
    incident_id,
    submitter_id,
    submission_key,
    evidence_bucket,
    evidence_path,
    latitude,
    longitude
  )
  values (
    p_incident_id,
    v_user_id,
    p_submission_key,
    'repair-evidence',
    p_evidence_path,
    p_latitude,
    p_longitude
  )
  returning * into v_evidence;

  update public.incidents
  set status = 'REPAIR_PENDING', updated_at = pg_catalog.now()
  where id = p_incident_id;

  insert into public.incident_history (
    incident_id,
    actor_id,
    actor_type,
    event_type,
    previous_status,
    new_status
  )
  values (
    p_incident_id,
    v_user_id,
    'user',
    'repair_evidence_submitted',
    v_incident.status,
    'REPAIR_PENDING'
  );

  return query
    select
      v_evidence.id,
      v_incident.id,
      v_incident.tracking_id,
      'REPAIR_PENDING'::text,
      v_evidence.created_at,
      false;
end;
$$;

create or replace function public.review_repair_evidence(
  p_repair_evidence_id uuid,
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
  v_submitter_id uuid;
  v_incident_id uuid;
  v_incident public.incidents%rowtype;
  v_next_status text;
begin
  if v_user_id is null
    or (auth.jwt() -> 'app_metadata' ->> 'role') <> 'reviewer' then
    raise exception 'reviewer authorization required';
  end if;

  if p_decision not in ('approve', 'reject', 'request_more') then
    raise exception 'invalid review decision';
  end if;

  if p_reason is null
    or pg_catalog.char_length(pg_catalog.btrim(p_reason)) not between 1 and 1000 then
    raise exception 'a review reason of 1 to 1000 characters is required';
  end if;

  select re.incident_id, re.submitter_id
  into v_incident_id, v_submitter_id
  from public.repair_evidence re
  where re.id = p_repair_evidence_id;

  if not found then
    raise exception 'repair evidence not found';
  end if;

  if p_decision = 'approve' and v_submitter_id = v_user_id then
    raise exception 'a submitter cannot approve their own repair evidence';
  end if;

  select *
  into v_incident
  from public.incidents i
  where i.id = v_incident_id
  for update;

  if not found or v_incident.status <> 'REPAIR_PENDING' then
    raise exception 'incident is not awaiting repair review';
  end if;

  v_next_status := case p_decision
    when 'approve' then 'RESOLVED'
    when 'reject' then 'OPEN'
    else 'REPAIR_PENDING'
  end;

  insert into public.repair_reviews (
    incident_id,
    repair_evidence_id,
    reviewer_id,
    decision,
    reason
  )
  values (
    v_incident_id,
    p_repair_evidence_id,
    v_user_id,
    p_decision,
    pg_catalog.btrim(p_reason)
  );

  update public.incidents
  set status = v_next_status, updated_at = pg_catalog.now()
  where id = v_incident_id;

  insert into public.incident_history (
    incident_id,
    actor_id,
    actor_type,
    event_type,
    previous_status,
    new_status
  )
  values (
    v_incident_id,
    v_user_id,
    'user',
    case p_decision
      when 'approve' then 'repair_approved'
      when 'reject' then 'repair_rejected'
      else 'more_repair_evidence_requested'
    end,
    v_incident.status,
    v_next_status
  );

  return query
    select v_incident_id, v_incident.tracking_id, v_next_status, p_decision;
end;
$$;

create or replace function public.lookup_citizen_report(p_submission_key uuid)
returns table (
  incident_id uuid,
  tracking_id text,
  status text,
  latitude double precision,
  longitude double precision,
  ai_service_status text,
  ai_classification text,
  ai_confidence numeric,
  ai_reason text,
  ai_model text,
  ai_assessed_at timestamptz,
  created_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  select
    i.id,
    i.tracking_id,
    i.status,
    i.latitude,
    i.longitude,
    i.ai_service_status,
    i.ai_classification,
    i.ai_confidence,
    i.ai_reason,
    i.ai_model,
    i.ai_assessed_at,
    i.created_at
  from public.reports r
  join public.incidents i on i.id = r.incident_id
  where r.submission_key = p_submission_key;
$$;

create or replace function public.submit_citizen_report(
  p_submission_key uuid,
  p_latitude double precision,
  p_longitude double precision,
  p_evidence_path text,
  p_description text
)
returns table (
  incident_id uuid,
  tracking_id text,
  status text,
  latitude double precision,
  longitude double precision,
  ai_service_status text,
  ai_classification text,
  ai_confidence numeric,
  ai_reason text,
  ai_model text,
  ai_assessed_at timestamptz,
  created_at timestamptz,
  duplicate_submission boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_incident public.incidents%rowtype;
begin
  if p_latitude is null or p_latitude < -90 or p_latitude > 90
    or p_longitude is null or p_longitude < -180 or p_longitude > 180 then
    raise exception 'invalid location';
  end if;

  if p_description is not null and char_length(p_description) > 500 then
    raise exception 'description too long';
  end if;

  if p_evidence_path !~ (
    '^citizen/' || p_submission_key::text || '/evidence$'
  ) then
    raise exception 'invalid evidence path';
  end if;

  if not exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'report-photos'
      and o.name = p_evidence_path
  ) then
    raise exception 'report evidence was not uploaded';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_submission_key::text, 0)
  );

  return query
    select
      i.id,
      i.tracking_id,
      i.status,
      i.latitude,
      i.longitude,
      i.ai_service_status,
      i.ai_classification,
      i.ai_confidence,
      i.ai_reason,
      i.ai_model,
      i.ai_assessed_at,
      i.created_at,
      true
    from public.reports r
    join public.incidents i on i.id = r.incident_id
    where r.submission_key = p_submission_key;

  if found then
    return;
  end if;

  insert into public.incidents (
    status,
    latitude,
    longitude
  )
  values (
    'NEEDS_REVIEW',
    p_latitude,
    p_longitude
  )
  returning * into v_incident;

  insert into public.reports (
    incident_id,
    submission_key,
    evidence_bucket,
    evidence_path,
    description
  )
  values (
    v_incident.id,
    p_submission_key,
    'report-photos',
    p_evidence_path,
    nullif(pg_catalog.btrim(p_description), '')
  );

  insert into public.incident_history (
    incident_id,
    actor_type,
    event_type,
    new_status
  )
  values (
    v_incident.id,
    'system',
    'citizen_report_submitted',
    'NEEDS_REVIEW'
  );

  return query
    select
      v_incident.id,
      v_incident.tracking_id,
      v_incident.status,
      v_incident.latitude,
      v_incident.longitude,
      v_incident.ai_service_status,
      v_incident.ai_classification,
      v_incident.ai_confidence,
      v_incident.ai_reason,
      v_incident.ai_model,
      v_incident.ai_assessed_at,
      v_incident.created_at,
      false;
end;
$$;

create or replace function public.record_hazard_assessment(
  p_incident_id uuid,
  p_service_status text,
  p_classification text,
  p_confidence numeric,
  p_reason text,
  p_model text,
  p_assessed_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_service_status not in ('success', 'unavailable', 'invalid_response') then
    raise exception 'invalid AI service status';
  end if;

  if p_service_status = 'success' then
    if p_classification not in ('likely_hazard', 'uncertain', 'unlikely')
      or p_confidence is null or p_confidence < 0 or p_confidence > 1
      or p_reason is null then
      raise exception 'invalid successful AI assessment';
    end if;
  elsif p_classification is not null or p_confidence is not null or p_reason is not null then
    raise exception 'failed AI assessment cannot include a classification';
  end if;

  update public.incidents
  set
    ai_service_status = p_service_status,
    ai_classification = p_classification,
    ai_confidence = p_confidence,
    ai_reason = pg_catalog.left(p_reason, 1000),
    ai_model = p_model,
    ai_assessed_at = p_assessed_at,
    updated_at = pg_catalog.now()
  where id = p_incident_id and status = 'NEEDS_REVIEW';

  if not found then
    raise exception 'incident not found or no longer awaiting review';
  end if;

  insert into public.incident_history (
    incident_id,
    actor_type,
    event_type,
    new_status
  )
  values (
    p_incident_id,
    'system',
    'ai_assessment_recorded',
    'NEEDS_REVIEW'
  );
end;
$$;

revoke all on function public.lookup_citizen_report(uuid) from public, anon, authenticated;
revoke all on function public.submit_citizen_report(uuid, double precision, double precision, text, text)
  from public, anon, authenticated;
revoke all on function public.record_hazard_assessment(uuid, text, text, numeric, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.lookup_citizen_report(uuid) to anon, authenticated;
grant execute on function public.submit_citizen_report(uuid, double precision, double precision, text, text)
  to anon, authenticated;
grant execute on function public.record_hazard_assessment(uuid, text, text, numeric, text, text, timestamptz)
  to service_role;

create policy "Citizens may upload private report evidence"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'report-photos'
    and name ~ '^citizen/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/evidence$'
  );

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'report-photos',
  'report-photos',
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
