create table wishes (
  id uuid primary key,
  data jsonb not null check (pg_column_size(data) < 1500000),
  created_at timestamptz default now()
);
alter table wishes enable row level security;
create policy "creer" on wishes for insert to anon with check (true);
-- lecture uniquement avec l'identifiant exact (impossible de lister)
create function get_wish(wid uuid) returns jsonb
language sql security definer set search_path = public
as $$ select data from wishes where id = wid $$;
grant execute on function get_wish(uuid) to anon;
