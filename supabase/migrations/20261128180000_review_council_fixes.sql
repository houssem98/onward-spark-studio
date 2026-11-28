-- L14 T6, the council's findings on the review of saved versions (20261128140000_report_reviews.sql).
-- A version names who saved it by id, and nobody who saved the version or created the report reviews
-- it; a report goes through one approval path, the version review or the older `approvals`, never
-- both; a sign-off comes only from an approval, so a stored snapshot never carries one.
alter table public.report_versions add column saved_by_id uuid references auth.users (id);

create or replace function private.number_version() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.org_id::text || new.report));
  select coalesce(max(version), 0) + 1 into new.version
  from public.report_versions where org_id = new.org_id and report = new.report;
  select name into new.saved_by from public.profiles where id = (select auth.uid());
  new.saved_by_id := auth.uid();
  new.saved_at := now();
  new.snapshot := new.snapshot - 'signoff';
  return new;
end $$;

-- The people who may not decide on a version: its saver and its report's creator.
create function private.made_version(o uuid, rpt text, v int, who uuid) returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.report_versions rv
    where rv.org_id = o and rv.report = rpt and rv.version = v and rv.saved_by_id = who
  ) or exists (
    select 1 from public.reports r where r.org_id = o and r.id = rpt and r.created_by = who
  )
$$;

create or replace function private.check_submission() returns trigger
  language plpgsql security definer set search_path = ''
as $$
declare
  pending int;
begin
  new.submitted_by := auth.uid();
  new.submitted_by_name := private.my_name();
  new.at := now();
  select p.name into new.reviewer_name from public.profiles p
  where p.id = new.reviewer and p.org_id = new.org_id
    and p.role in ('reviewer', 'model_validator', 'admin');
  if new.reviewer_name is null then
    raise exception 'The reviewer must be on your organisation''s reviewer list.';
  end if;
  if new.reviewer = new.submitted_by then
    raise exception 'The submitter cannot review their own report.';
  end if;
  if private.made_version(new.org_id, new.report, new.version, new.reviewer) then
    raise exception 'The reviewer saved this version or created its report, so cannot review it.';
  end if;
  if exists (
    select 1 from public.submissions s
    where s.kind = 'report' and s.subject = new.report and s.org_id = new.org_id
  ) then
    raise exception 'Report % is in the approvals queue, so its versions are not reviewed.', new.report;
  end if;
  perform pg_advisory_xact_lock(hashtext('review' || new.org_id::text || new.report));
  select r.version into pending from public.report_reviews r
  where r.org_id = new.org_id and r.report = new.report
    and not exists (
      select 1 from public.review_steps s
      where s.org_id = r.org_id and s.report = r.report and s.version = r.version and s.kind <> 'comment'
    );
  if pending is not null then
    raise exception 'Version % is still under review.', pending;
  end if;
  return new;
end $$;

create or replace function private.check_step() returns trigger
  language plpgsql security definer set search_path = ''
as $$
declare
  r public.report_reviews;
  decided text;
begin
  new.by_id := auth.uid();
  new.by_name := private.my_name();
  new.at := now();
  select * into r from public.report_reviews
  where org_id = new.org_id and report = new.report and version = new.version;
  if r.report is null then
    raise exception 'Version % of % is not under review in your organisation.', new.version, new.report;
  end if;
  select kind into decided from public.review_steps
  where org_id = new.org_id and report = new.report and version = new.version and kind <> 'comment';
  if decided is not null then
    raise exception 'Version % is already %.', new.version, lower(decided);
  end if;
  if new.kind = 'comment' then
    if new.by_id not in (r.submitted_by, r.reviewer) then
      raise exception 'Only the submitter and the reviewer may comment.';
    end if;
    if btrim(new.text) = '' then raise exception 'A comment needs text.'; end if;
  else
    if new.by_id = r.submitted_by then
      raise exception 'The submitter cannot approve or reject their own report, whatever their role.';
    end if;
    if new.by_id <> r.reviewer then
      raise exception 'Only the assigned reviewer, %, may decide.', r.reviewer_name;
    end if;
    if private.made_version(new.org_id, new.report, new.version, new.by_id) then
      raise exception 'The reviewer saved this version or created its report, so cannot decide on it.';
    end if;
    if not private.may_approve() then
      raise exception 'Your role no longer may approve or reject.';
    end if;
    if new.kind = 'Rejected' and btrim(new.text) = '' then
      raise exception 'A rejection needs a comment.';
    end if;
  end if;
  return new;
end $$;

-- The older path refuses a report whose versions are reviewed.
create function private.refuse_reviewed_report() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  if new.kind = 'report' and exists (
    select 1 from public.report_reviews r where r.org_id = new.org_id and r.report = new.subject
  ) then
    raise exception 'Report % is reviewed by version, not through approvals.', new.subject;
  end if;
  return new;
end $$;

create trigger refuse_reviewed_report before insert on public.submissions
  for each row execute function private.refuse_reviewed_report();
create trigger refuse_reviewed_report before insert on public.approvals
  for each row execute function private.refuse_reviewed_report();

revoke execute on function private.made_version(uuid, text, int, uuid) from public, anon;

-- Every review step stays as written, whoever holds the connection.
create function private.immutable_review() returns trigger
  language plpgsql set search_path = ''
as $$ begin raise exception 'review steps are immutable'; end $$;

create trigger immutable before update or delete on public.report_reviews
  for each row execute function private.immutable_review();
create trigger immutable before update or delete on public.review_steps
  for each row execute function private.immutable_review();

-- An ended session is refused, not told its org names no bank.
create or replace function public.my_bank() returns text
  language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.session_active() then raise exception 'Not signed in'; end if;
  return (select o.listed_bank from public.orgs o where o.id = private.my_org());
end $$;

-- Audit events are append-only for clients and for the owner while the trigger stands; an owner can
-- disable it, as the human did on 2026-11-28 to delete four "Alpha report" events the L14 T5b test
-- run had written into the test project's org A (the L14 journal's T5b entry). This event records
-- that deletion where the trail is read; the orgs exist in the test project only.
insert into public.audit_events (org_id, module, entity, action, detail, actor)
select o.id, 'Reports', 'audit_events', 'Deleted',
  'Four audit events the L14 T5b test run wrote, for reports it drafted under the seed''s report title, were deleted by the database owner on 2026-11-28 with the append-only trigger disabled.',
  'Database owner'
from public.orgs o where o.id = '00000000-0000-4000-8000-00000000000a';
