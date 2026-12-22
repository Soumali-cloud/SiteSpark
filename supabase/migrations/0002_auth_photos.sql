-- Sites can belong to a signed-in user (null = anonymous, edit-key only).
alter table sites add column owner_id uuid references auth.users(id) on delete set null;
create index sites_owner on sites (owner_id);

-- Public bucket for site photos: anyone can VIEW (the sites are public),
-- but only our server (service role) can upload, after checking the user and the file.
insert into storage.buckets (id, name, public) values ('site-photos', 'site-photos', true)
on conflict (id) do nothing;
