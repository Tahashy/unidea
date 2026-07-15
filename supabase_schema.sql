-- ==========================================
-- ESQUEMA COMPLETO PARA UNIDEA V1
-- Puedes copiar y pegar todo este archivo en el SQL Editor de Supabase
-- ==========================================

-- ==========================================
-- 0. FUNCIONES AUXILIARES (SECURITY DEFINER)
-- ==========================================
-- Esta función evita la recursión infinita en las políticas RLS
create or replace function public.get_user_grupos()
returns setof uuid
language sql
security definer
set search_path = public
as $$
  select grupo_id from grupo_miembros where user_id = auth.uid();
$$;

-- ==========================================
-- 1. EVENTOS DEL CALENDARIO
-- ==========================================
create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  titulo text not null, 
  tipo text check (tipo in ('examen', 'tarea', 'clase')), 
  fecha timestamptz not null, 
  created_at timestamptz default now()
);

alter table public.eventos enable row level security;

create policy "Usuarios pueden ver sus propios eventos" on public.eventos
  for select using (auth.uid() = user_id);
create policy "Usuarios pueden crear sus propios eventos" on public.eventos
  for insert with check (auth.uid() = user_id);
create policy "Usuarios pueden actualizar sus propios eventos" on public.eventos
  for update using (auth.uid() = user_id);
create policy "Usuarios pueden eliminar sus propios eventos" on public.eventos
  for delete using (auth.uid() = user_id);

-- ==========================================
-- 2. GRUPOS Y MIEMBROS
-- ==========================================
create table public.grupos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null, 
  codigo text unique not null,
  creador_id uuid references auth.users not null,
  created_at timestamptz default now()
);

create table public.grupo_miembros (
  grupo_id uuid references public.grupos on delete cascade,
  user_id uuid references auth.users on delete cascade,
  rol text default 'miembro' check (rol in ('admin', 'miembro')),
  created_at timestamptz default now(),
  primary key (grupo_id, user_id)
);

alter table public.grupos enable row level security;
alter table public.grupo_miembros enable row level security;

-- Políticas para grupos
create policy "Usuarios pueden ver grupos a los que pertenecen" on public.grupos
  for select using (
    creador_id = auth.uid() OR 
    id in (select public.get_user_grupos())
  );

create policy "Cualquiera puede crear grupos" on public.grupos
  for insert with check (auth.uid() = creador_id);

-- Políticas para miembros
create policy "Usuarios pueden ver miembros de sus grupos" on public.grupo_miembros
  for select using (grupo_id in (select public.get_user_grupos()));

create policy "Usuarios pueden unirse a grupos" on public.grupo_miembros
  for insert with check (auth.uid() = user_id);

-- ==========================================
-- 3. CHAT INTERNO (MENSAJES)
-- ==========================================
create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid references public.grupos on delete cascade not null,
  user_id uuid references auth.users not null,
  contenido text,
  archivo_url text,
  archivo_tipo text,
  created_at timestamptz default now()
);

alter table public.mensajes enable row level security;

create policy "Usuarios pueden ver mensajes de sus grupos" on public.mensajes
  for select using (grupo_id in (select public.get_user_grupos()));

create policy "Usuarios pueden enviar mensajes a sus grupos" on public.mensajes
  for insert with check (
    auth.uid() = user_id and
    grupo_id in (select public.get_user_grupos())
  );

-- ==========================================
-- 4. TAREAS KANBAN
-- ==========================================
create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid references public.grupos on delete cascade not null,
  titulo text not null, 
  estado text default 'por_hacer' check (estado in ('por_hacer', 'en_progreso', 'listo')),
  asignado_a uuid references auth.users,
  created_at timestamptz default now()
);

alter table public.tareas enable row level security;

create policy "Usuarios pueden ver tareas de sus grupos" on public.tareas
  for select using (grupo_id in (select public.get_user_grupos()));

create policy "Usuarios pueden crear tareas en sus grupos" on public.tareas
  for insert with check (grupo_id in (select public.get_user_grupos()));

create policy "Usuarios pueden actualizar tareas en sus grupos" on public.tareas
  for update using (grupo_id in (select public.get_user_grupos()));

create policy "Usuarios pueden eliminar tareas en sus grupos" on public.tareas
  for delete using (grupo_id in (select public.get_user_grupos()));

-- ==========================================
-- 5. NOTAS Y ALERTAS
-- ==========================================
create table public.notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  curso text not null, 
  nota numeric not null, 
  peso numeric not null,
  created_at timestamptz default now()
);

alter table public.notas enable row level security;

create policy "Usuarios pueden ver sus propias notas" on public.notas
  for select using (auth.uid() = user_id);

create policy "Usuarios pueden registrar sus notas" on public.notas
  for insert with check (auth.uid() = user_id);

create policy "Usuarios pueden actualizar sus notas" on public.notas
  for update using (auth.uid() = user_id);

create policy "Usuarios pueden eliminar sus notas" on public.notas
  for delete using (auth.uid() = user_id);

-- ==========================================
-- 6. HABILITAR REALTIME (WEBSOCKETS)
-- ==========================================
-- Esto permite que los cambios en estas tablas se emitan en tiempo real
alter publication supabase_realtime add table public.mensajes;
alter publication supabase_realtime add table public.tareas;

-- ==========================================
-- 7. FUNCIONES PARA UNIRSE A GRUPOS
-- ==========================================
create or replace function public.obtener_grupo_por_codigo(codigo_ingresado text)
returns table(id uuid, nombre text)
language sql
security definer
set search_path = public
as $$
  select id, nombre from public.grupos where codigo = codigo_ingresado;
$$;

-- ==========================================
-- 8. STORAGE (ARCHIVOS ADJUNTOS)
-- ==========================================
-- Crear el bucket de almacenamiento (asegúrate de que "storage" schema exista o créalo desde el dashboard)
insert into storage.buckets (id, name, public) 
values ('adjuntos', 'adjuntos', true)
on conflict (id) do nothing;

-- Políticas para permitir subida y lectura de archivos en el bucket "adjuntos"
create policy "Cualquiera puede leer los adjuntos"
  on storage.objects for select
  using ( bucket_id = 'adjuntos' );

create policy "Usuarios autenticados pueden subir adjuntos"
  on storage.objects for insert
  with check ( bucket_id = 'adjuntos' and auth.uid() = owner );

