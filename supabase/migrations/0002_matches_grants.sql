-- Public access required by the quiz and live wall; RLS still applies.
grant usage on schema public to anon;
grant select, insert on table public.matches to anon;
grant usage, select on sequence public.matches_id_seq to anon;
