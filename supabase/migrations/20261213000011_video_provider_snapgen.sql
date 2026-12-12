-- Text-to-video through the SnapGen gateway, beside HeyGen (AI Twin).
-- New content format `video_ai` (AI-generated footage, no avatar) and asset provider `snapgen`.
alter table public.content_items drop constraint if exists content_items_format_check;
alter table public.content_items add constraint content_items_format_check
  check (format in ('video_avatar','video_ai','video_quote','carousel','image','story'));

alter table public.assets drop constraint if exists assets_provider_check;
alter table public.assets add constraint assets_provider_check
  check (provider in ('heygen','snapgen','manual'));

-- Which video engine a tenant uses by default ("snapgen" until the author's AI Twin is ready).
alter table public.tenant_config
  add column if not exists video jsonb not null default '{"provider":"snapgen","model":"seedance-2.0-t2v","seconds":8,"resolution":"720p"}';
