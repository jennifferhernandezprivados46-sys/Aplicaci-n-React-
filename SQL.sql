-- Crear tabla de libros
create table public.libros (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  titulo text not null,
  autor text not null,
  categoria text not null,
  anio integer not null,
  portada_url text,
  descripcion text not null
);

-- Habilitar Row Level Security (RLS)
alter table public.libros enable row level security;

-- Políticas de acceso para lectura y escritura públicas (para fines del proyecto)
create policy "Permitir lectura pública" on public.libros for select using (true);
create policy "Permitir inserción pública" on public.libros for insert with check (true);