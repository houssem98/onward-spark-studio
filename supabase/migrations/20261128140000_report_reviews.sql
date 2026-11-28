-- L14 T5b: production reviews a saved report version, as the demo does since L5 T4 (src/lib/review.ts).
-- The human's rulings of 2026-11-28: a credit analyst may draft reports in their own org, creating a
-- report and saving its versions; the loop applies this migration to the test project. A version is
-- submitted to a reviewer of the same org whose role may approve, never the submitter; the reviewer
-- alone decides, once; the submitter and the reviewer may comment until then. Every step is a new row
-- that no client changes or deletes, and each writes its audit event.
create function private.may_draft() returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('credit_analyst', 'investigator', 'reviewer', 'admin')
  )
$$;
revoke execute on function private.may_draft() from public, anon;
grant execute on function private.may_draft() to authenticated;

alter policy "add to own org" on public.reports
  with check (org_id = (select private.my_org()) and (select private.may_draft()) and (select private.session_active()));
alter policy "add to own org" on public.report_versions
  with check (org_id = (select private.my_org()) and (select private.may_draft()) and (select private.session_active()));

-- Who may review in the caller's org, the roles that may approve (`private.may_approve`): the
-- reviewer list the database holds.
create function public.org_reviewers() returns table (id uuid, name text)
  language sql stable security definer set search_path = ''
as $$
  select p.id, p.name from public.profiles p
  where p.org_id = private.my_org() and private.session_active()
    and p.role in ('reviewer', 'model_validator', 'admin')
  order by p.name
$$;
revoke execute on function public.org_reviewers() from public, anon;
grant execute on function public.org_reviewers() to authenticated;

create table public.report_reviews (
  org_id uuid not null default private.my_org() references public.orgs (id),
  report text not null,
  version int not null,
  submitted_by uuid not null default auth.uid() references auth.users (id),
  submitted_by_name text not null default '',
  reviewer uuid not null references auth.users (id),
  reviewer_name text not null default '',
  at timestamptz not null default now(),
  primary key (org_id, report, version),
  foreign key (org_id, report, version) references public.report_versions (org_id, report, version)
);

create table public.review_steps (
  id bigint generated always as identity primary key,
  org_id uuid not null default private.my_org() references public.orgs (id),
  report text not null,
  version int not null,
  kind text not null check (kind in ('comment', 'Approved', 'Rejected')),
  by_id uuid not null default auth.uid() references auth.users (id),
  by_name text not null default '',
  at timestamptz not null default now(),
  text text not null default '',
  foreign key (org_id, report, version) references public.report_reviews (org_id, report, version)
);
-- One decision per version: a second approval, or an approval after a rejection, is refused.
create unique index one_review_decision on public.review_steps (org_id, report, version)
  where kind <> 'comment';

alter table public.report_reviews enable row level security;
alter table public.review_steps enable row level security;
revoke all on public.report_reviews, public.review_steps from anon, authenticated;
grant select on public.report_reviews, public.review_steps to authenticated;
grant insert (report, version, reviewer) on public.report_reviews to authenticated;
grant insert (report, version, kind, text) on public.review_steps to authenticated;

create policy "read own org" on public.report_reviews for select to authenticated
  using (org_id = (select private.my_org()) and (select private.session_active()));
create policy "read own org" on public.review_steps for select to authenticated
  using (org_id = (select private.my_org()) and (select private.session_active()));
create policy "submit in own org" on public.report_reviews for insert to authenticated
  with check (
    org_id = (select private.my_org()) and submitted_by = (select auth.uid())
    and (select private.session_active())
  );
create policy "review in own org" on public.review_steps for insert to authenticated
  with check (
    org_id = (select private.my_org()) and by_id = (select auth.uid())
    and (select private.session_active())
  );

create function private.check_submission() returns trigger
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

create function private.check_step() returns trigger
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
    if new.kind = 'Rejected' and btrim(new.text) = '' then
      raise exception 'A rejection needs a comment.';
    end if;
  end if;
  return new;
end $$;

create trigger check_submission before insert on public.report_reviews
  for each row execute function private.check_submission();
create trigger check_step before insert on public.review_steps
  for each row execute function private.check_step();

-- Each step writes its audit event; an approval makes the report Approved, as a model's does.
create function private.audit_review() returns trigger
  language plpgsql security definer set search_path = ''
as $$
declare
  rec jsonb := to_jsonb(new);
begin
  insert into public.audit_events (org_id, module, entity, action, detail)
  values (
    new.org_id, 'Reports', new.report,
    case
      when tg_table_name = 'report_reviews' then 'Submitted'
      when rec ->> 'kind' = 'comment' then 'Commented'
      else rec ->> 'kind'
    end,
    case
      when tg_table_name = 'report_reviews' then 'Version ' || new.version || ' to ' || (rec ->> 'reviewer_name')
      else 'Version ' || new.version || ': ' || (rec ->> 'text')
    end
  );
  if rec ->> 'kind' = 'Approved' then
    update public.reports set status = 'Approved' where org_id = new.org_id and id = new.report;
  end if;
  return null;
end $$;

create trigger audit after insert on public.report_reviews
  for each row execute function private.audit_review();
create trigger audit after insert on public.review_steps
  for each row execute function private.audit_review();
