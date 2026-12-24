-- =========================================================================
-- Schéma Supabase de l'application de vœux
-- À exécuter dans Supabase > SQL Editor
-- =========================================================================

create extension if not exists pgcrypto;

-- -------------------------------------------------------------------------
-- Table wishes
-- -------------------------------------------------------------------------
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  share_token uuid not null unique default gen_random_uuid(),
  recipient text not null default '',
  message text not null default '',
  animation text not null default 'neige',
  prenom text not null default '',
  nom text not null default '',
  postnom text not null default '',
  photo_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Colonnes manquantes si la table existait déjà dans une version antérieure
alter table public.wishes add column if not exists share_token uuid not null default gen_random_uuid();
alter table public.wishes add column if not exists recipient text not null default '';
alter table public.wishes add column if not exists message text not null default '';
alter table public.wishes add column if not exists animation text not null default 'neige';
alter table public.wishes add column if not exists prenom text not null default '';
alter table public.wishes add column if not exists nom text not null default '';
alter table public.wishes add column if not exists postnom text not null default '';
alter table public.wishes add column if not exists photo_paths jsonb not null default '[]'::jsonb;
alter table public.wishes add column if not exists created_at timestamptz not null default now();
alter table public.wishes add column if not exists reply_to uuid references public.wishes(id) on delete set null;
alter table public.wishes add column if not exists is_reply boolean not null default false;

alter table public.wishes enable row level security;

-- Aucune lecture directe de la table : les vœux ne sont lisibles que par get_wish(token).
drop policy if exists "insert_wishes" on public.wishes;
create policy "insert_wishes"
  on public.wishes
  for insert
  to anon, authenticated
  with check (true);

revoke update on table public.wishes from anon, authenticated;
grant insert (reply_to, is_reply) on table public.wishes to authenticated;

-- -------------------------------------------------------------------------
-- Création d'un vœu : contourne les droits colonne de la table et renvoie
-- uniquement le share_token (uuid) nécessaire à la construction du lien.
-- -------------------------------------------------------------------------
create or replace function public.create_wish(
  p_recipient text,
  p_message text,
  p_animation text,
  p_prenom text,
  p_nom text,
  p_postnom text,
  p_photo_paths jsonb default '[]'::jsonb
)
returns uuid
language sql
security definer
set search_path = public
as $$
  insert into public.wishes (recipient, message, animation, prenom, nom, postnom, photo_paths)
  values (
    coalesce(p_recipient, ''),
    coalesce(p_message, ''),
    coalesce(nullif(p_animation, ''), 'neige'),
    coalesce(p_prenom, ''),
    coalesce(p_nom, ''),
    coalesce(p_postnom, ''),
    coalesce(p_photo_paths, '[]'::jsonb)
  )
  returning share_token
$$;

revoke all on function public.create_wish(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.create_wish(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- -------------------------------------------------------------------------
-- Lecture d'un vœu par son share_token (impossible de lister les vœux)
-- Retourne null si le token est invalide/expiré.
-- -------------------------------------------------------------------------
create or replace function public.get_wish(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when w.id is null then null
    else jsonb_build_object(
      'id', w.id,
      'locked', false,
      'recipient', w.recipient,
      'message', w.message,
      'prenom', w.prenom,
      'nom', w.nom,
      'postnom', w.postnom,
      'animation', w.animation,
      'photo_paths', coalesce(w.photo_paths, '[]'::jsonb),
      'is_reply', coalesce(w.is_reply, false),
      'reply_to', w.reply_to,
      'created_at', w.created_at
    )
  end
  from (
    select * from public.wishes where share_token = p_token limit 1
  ) w;
$$;

revoke all on function public.get_wish(uuid) from public;
grant execute on function public.get_wish(uuid) to anon, authenticated;

-- -------------------------------------------------------------------------
-- Réponse à un vœu : crée un vœu lié (is_reply = true).
-- Refuse toute réponse à un vœu qui est déjà une réponse.
-- -------------------------------------------------------------------------
create or replace function public.send_reply(
  p_reply_to uuid,
  p_recipient text,
  p_message text,
  p_animation text,
  p_prenom text,
  p_nom text,
  p_postnom text,
  p_photo_paths jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_reply boolean;
  v_token uuid;
begin
  if p_reply_to is null then
    raise exception 'Ce vœu est introuvable.';
  end if;

  select w.is_reply into v_is_reply
  from public.wishes w
  where w.id = p_reply_to
  limit 1;

  if not found then
    raise exception 'Ce vœu est introuvable.';
  end if;

  if coalesce(v_is_reply, false) then
    raise exception 'Impossible de répondre à une réponse.';
  end if;

  insert into public.wishes (
    reply_to, is_reply, recipient, message, animation, prenom, nom, postnom, photo_paths
  )
  values (
    p_reply_to,
    true,
    coalesce(p_recipient, ''),
    coalesce(p_message, ''),
    coalesce(nullif(p_animation, ''), 'neige'),
    coalesce(p_prenom, ''),
    coalesce(p_nom, ''),
    coalesce(p_postnom, ''),
    coalesce(p_photo_paths, '[]'::jsonb)
  )
  returning share_token into v_token;

  return v_token;
end;
$$;

revoke all on function public.send_reply(uuid, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.send_reply(uuid, text, text, text, text, text, text, jsonb) to authenticated;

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
