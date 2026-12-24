-- =========================================================================
-- Schéma Supabase de l'application de vœux
-- À exécuter dans Supabase > SQL Editor
-- =========================================================================

create extension if not exists pgcrypto;

-- Supprime l'ancien schéma (id / data jsonb / get_wish(uuid)) s'il existe.
-- ATTENTION : supprime les anciens vœux stockés avec ce schéma.
drop function if exists public.get_wish(uuid);
drop table if exists public.wishes;

-- -------------------------------------------------------------------------
-- Table wishes
-- -------------------------------------------------------------------------
create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  share_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  recipient text not null default '',
  message text not null default '',
  animation text not null default 'neige',
  prenom text not null default '',
  nom text not null default '',
  postnom text not null default '',
  modele text not null default 'nuit',
  photo_paths text[] not null default '{}',
  open_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.wishes enable row level security;

-- Insertion uniquement (aucune lecture directe de la table).
-- Les connexions anonymes Supabase ont le rôle "authenticated" (avec is_anonymous = true),
-- d'où l'autorisation pour anon ET authenticated.
drop policy if exists "insert_wishes" on public.wishes;
create policy "insert_wishes"
  on public.wishes
  for insert
  to anon, authenticated
  with check (true);

-- -------------------------------------------------------------------------
-- Lecture d'un vœu par son share_token (pas d'énumération possible)
-- Retourne :
--   - null si le token est invalide/expiré
--   - { locked: true, open_at, ... } si l'ouverture est programmée
--   - { locked: false, recipient, message, prenom, nom, postnom,
--       animation, modele, photo_paths, created_at } sinon
-- -------------------------------------------------------------------------
create or replace function public.get_wish(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when w.id is null then null
    when w.open_at is not null and w.open_at > now() then
      jsonb_build_object(
        'locked', true,
        'open_at', w.open_at,
        'recipient', w.recipient,
        'prenom', w.prenom,
        'nom', w.nom,
        'postnom', w.postnom,
        'animation', w.animation,
        'modele', w.modele
      )
    else
      jsonb_build_object(
        'locked', false,
        'recipient', w.recipient,
        'message', w.message,
        'prenom', w.prenom,
        'nom', w.nom,
        'postnom', w.postnom,
        'animation', w.animation,
        'modele', w.modele,
        'photo_paths', to_jsonb(w.photo_paths),
        'created_at', w.created_at
      )
  end
  from (
    select * from public.wishes where share_token = p_token limit 1
  ) w;
$$;

revoke all on function public.get_wish(text) from public;
grant execute on function public.get_wish(text) to anon, authenticated;

-- -------------------------------------------------------------------------
-- Bucket public wish-media pour les photos
-- -------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('wish-media', 'wish-media', true)
on conflict (id) do update set public = true;

drop policy if exists "wish_media_read" on storage.objects;
create policy "wish_media_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'wish-media');

-- Chaque utilisateur (session anonyme incluse) ne dépose que dans son dossier <uid>/
drop policy if exists "wish_media_insert" on storage.objects;
create policy "wish_media_insert"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'wish-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
