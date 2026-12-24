-- =========================================================================
-- Migration : réponses aux vœux (profondeur maximale = 1)
-- À copier-coller dans Supabase > SQL Editor.
-- Ne supprime aucune table ni aucune donnée.
-- =========================================================================

-- 1) Colonnes de réponse sur wishes
alter table public.wishes
  add column if not exists reply_to uuid references public.wishes(id) on delete set null;

alter table public.wishes
  add column if not exists is_reply boolean not null default false;

-- 2) Insertion autorisée au rôle authenticated (colonnes reply_to / is_reply),
--    aucune modification possible ensuite (pas de UPDATE).
revoke update on table public.wishes from anon, authenticated;
grant insert (reply_to, is_reply) on table public.wishes to authenticated;

-- 3) get_wish renvoie aussi id, reply_to et is_reply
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

-- 4) send_reply : crée une réponse et refuse toute réponse à une réponse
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
