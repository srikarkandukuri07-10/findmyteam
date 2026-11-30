-- D34 follow-up: the app no longer sends a birth year, so the old 9-argument save_onboarding_details goes.
drop function public.save_onboarding_details(text, text, text, public.degree, smallint, smallint, smallint, smallint, text);
