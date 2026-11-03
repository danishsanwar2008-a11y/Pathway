-- Lets the import scripts read and write EC rows. Automatic table exposure is off in
-- this project, so 001 only gave access to anon. Run after 001. Safe to run more than
-- once. Only the service role key gets this; the public site stays read-only.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.opportunities to service_role;
