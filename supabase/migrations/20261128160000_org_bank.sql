-- L14 T5: the listed bank production calls each organisation's own, by the exchange's company id
-- (`src/lib/tn-filings.ts#export const LISTED_BANKS`). The human's rulings of 2026-11-28: it lives in
-- the database, and the test project's Alpha is BIAT and Bravo is STB; the two ids are the test
-- project's seed orgs (`supabase/seed.sql`), so the updates match no row anywhere else.
alter table public.orgs add column listed_bank text;
update public.orgs set listed_bank = '3126' where id = '00000000-0000-4000-8000-00000000000a';
update public.orgs set listed_bank = '3136' where id = '00000000-0000-4000-8000-00000000000b';

create function public.my_bank() returns text
  language sql stable security definer set search_path = ''
as $$
  select o.listed_bank from public.orgs o
  where o.id = private.my_org() and private.session_active()
$$;
revoke execute on function public.my_bank() from public, anon;
grant execute on function public.my_bank() to authenticated;
