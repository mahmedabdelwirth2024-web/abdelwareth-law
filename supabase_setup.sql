-- =====================================================================
-- مكتب الأستاذ محمد عبدالوارث للمحاماة والاستشارات القانونية
-- Supabase Cloud Sync Schema (آمن بالكامل عبر Row-Level Security)
-- =====================================================================
-- انسخ هذا الكود والصقه في: Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.office_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- تفعيل حماية الصفوف (كل مستخدم يرى ويعدل بياناته فقط)
alter table public.office_state enable row level security;

drop policy if exists "Users manage own office state" on public.office_state;
create policy "Users manage own office state"
  on public.office_state
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- تفعيل المزامنة الفورية (Realtime) بين الآيفون والكمبيوتر
do $$
begin
  alter publication supabase_realtime add table public.office_state;
exception when duplicate_object then
  null;
end $$;

-- إنشاء حاوية ملفات خاصة (Storage) لحفظ صور التوكيل والبطاقة وعريضة الدعوى ومزامنتها
insert into storage.buckets (id, name, public)
values ('office_docs', 'office_docs', false)
on conflict (id) do nothing;

drop policy if exists "Users manage own office docs" on storage.objects;
create policy "Users manage own office docs"
  on storage.objects
  for all
  using (bucket_id = 'office_docs' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'office_docs' and auth.uid()::text = (storage.foldername(name))[1]);

