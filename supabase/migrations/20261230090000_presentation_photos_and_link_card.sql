-- Brokers' own photos in a presentation, and the picture shown when its link is pasted into a message.
alter table public.presentation_spaces add column photos jsonb;
alter table public.presentations add column card_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('space-photos', 'space-photos', true, 5242880, array['image/jpeg']);

create policy "Brokers can add presentation photos" on storage.objects for insert to authenticated
with check (bucket_id = 'space-photos' and (select private.is_broker()));

create or replace function public.get_presentation(p_slug text)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare r jsonb;
begin
  if p_slug is null or length(p_slug) < 16 then return null; end if;
  select jsonb_build_object(
    'title', p.title, 'client', p.client_name, 'company', p.client_company, 'logo', p.logo_path,
    'spaces', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id, 'a', s.address, 's', s.floor, 'ar', s.area, 'bo', s.borough,
        'sf', s.size_sf, 'r', s.asking_rent_psf, 'mo', s.asking_monthly,
        'ty', s.type, 'cd', s.condition, 'lt', s.lease_type, 'd', s.notes,
        'la', s.lat, 'lo', s.lng, 'n', ps.bullets, 'p', ps.photos,
        'g', coalesce((
          select jsonb_agg(jsonb_build_array(ph.sheet_file, ph."row", ph.width, ph.rows_in_sheet, ph.sheet_width) order by ph.position)
          from public.space_photos ph where ph.space_id = s.id), '[]'::jsonb)
      ) order by ps.position)
      from public.presentation_spaces ps
      join public.spaces s on s.id = ps.space_id
      where ps.slug = p.slug and s.status <> 'Not available'), '[]'::jsonb))
  into r
  from public.presentations p where p.slug = p_slug;
  if r is not null then
    update public.presentations set open_count = open_count + 1, first_opened_at = coalesce(first_opened_at, now()) where slug = p_slug;
  end if;
  return r;
end
$function$;

-- just enough for a link preview; does not count as the client opening it
create function public.get_presentation_card(p_slug text)
returns jsonb language sql stable security definer set search_path to '' as $function$
  select jsonb_build_object('title', p.title, 'client', p.client_name, 'company', p.client_company, 'card', p.card_path,
    'count', (select count(*) from public.presentation_spaces ps join public.spaces s on s.id = ps.space_id where ps.slug = p.slug and s.status <> 'Not available'))
  from public.presentations p where length(p_slug) >= 16 and p.slug = p_slug
$function$;
revoke all on function public.get_presentation_card(text) from public;
grant execute on function public.get_presentation_card(text) to anon, authenticated;
