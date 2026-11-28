-- Team-only sales materials library for the Sales Hub.
-- Shareable items link to pages already on the site (url).
-- Team-only items keep their full HTML in the database (html), readable only by active hub team members.
-- Document content is loaded straight into the table and is never committed to this public repo.
create table public.hub_sales_materials (
 slug text primary key check (slug ~ '^[a-z0-9-]{1,60}$'),
 title text not null,
 product text not null,
 description text not null default '',
 url text,
 html text,
 personalize boolean not null default false,
 sort integer not null default 100,
 updated_at timestamptz not null default now(),
 constraint hub_sales_materials_one_source check ((url is not null) <> (html is not null))
);
alter table public.hub_sales_materials enable row level security;
revoke all on public.hub_sales_materials from public,anon,authenticated;
grant select on public.hub_sales_materials to authenticated;
create policy team_material_read on public.hub_sales_materials for select to authenticated using ((select public.hub_is_team_member()));
