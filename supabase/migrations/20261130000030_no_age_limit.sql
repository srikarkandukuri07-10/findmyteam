-- D34 · No age limit. Onboarding no longer asks for a birth year, and nothing in the database restricts it.
-- Reason: a student was blocked at onboarding because the form accepted 1986–2012 but the database only 1990–2015.

-- 1. No range on birth_year (the column stays, nullable, for accounts that already gave one).
alter table public.profiles drop constraint if exists profiles_birth_year_check;

-- 2. Finishing onboarding no longer needs a birth year.
alter table public.profiles drop constraint profiles_onboarding_complete;
alter table public.profiles add constraint profiles_onboarding_complete check (
  onboarded_at is null or (
    display_name is not null and degree is not null and branch_id is not null and year_of_study is not null
    and graduation_year is not null and consent_version is not null and consented_at is not null
  )
);

-- 3. Card 1 without a birth year. Same checks as before (20261111000021_college_as_text.sql).
--    The old 9-argument version stays until the new app is deployed, so sign-ups keep working during the switch;
--    drop it in a later migration.
create function public.save_onboarding_details(
  p_display_name text,
  p_phone text,
  p_college text,
  p_degree public.degree,
  p_branch_id smallint,
  p_year_of_study smallint,
  p_graduation_year smallint,
  p_consent_version text
)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s-]', '', 'g');
  v_college text := regexp_replace(btrim(coalesce(p_college, '')), '\s+', ' ', 'g');
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles where id = v_uid and onboarded_at is not null) then
    raise exception 'already_onboarded' using errcode = 'P0001';
  end if;
  if coalesce(btrim(p_consent_version), '') = '' then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if v_phone ~ '^[6-9][0-9]{9}$' then v_phone := '+91' || v_phone; end if;
  if v_phone ~ '^91[6-9][0-9]{9}$' then v_phone := '+' || v_phone; end if;
  if v_phone !~ '^\+91[6-9][0-9]{9}$' then
    raise exception 'invalid_phone' using errcode = '22023';
  end if;
  if exists (select 1 from public.profile_private where phone = v_phone and user_id <> v_uid) then
    raise exception 'phone_in_use' using errcode = 'P0001';
  end if;
  if char_length(v_college) < 3 or char_length(v_college) > 120 then
    raise exception 'invalid_college' using errcode = '22023';
  end if;

  insert into public.profile_private (user_id, phone) values (v_uid, v_phone)
  on conflict (user_id) do update set phone = excluded.phone, updated_at = now();

  update public.profiles
  set display_name     = btrim(p_display_name),
      college_id       = null,
      college_other    = v_college,
      degree           = p_degree,
      branch_id        = p_branch_id,
      year_of_study    = p_year_of_study,
      graduation_year  = p_graduation_year,
      consent_version  = p_consent_version,
      consented_at     = now(),
      details_saved_at = now()
  where id = v_uid;
end;
$$;

revoke all on function public.save_onboarding_details(text, text, text, public.degree, smallint, smallint, smallint, text) from public, anon;
grant execute on function public.save_onboarding_details(text, text, text, public.degree, smallint, smallint, smallint, text) to authenticated;
