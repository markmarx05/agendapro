-- Fase 2: tabela de perfil do usuário, ligada ao login do Supabase Auth.
-- Nomes de coluna em camelCase para casar com o schema.prisma da Fase 3 (ver DATABASE.md).

create table "User" (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null,
  email      text not null unique,
  phone      text,
  photo      text,
  language   text not null default 'pt-BR',
  theme      text not null default 'light',
  timezone   text not null default 'America/Sao_Paulo',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

-- Ativa RLS: sem isso, qualquer pessoa com a chave anon poderia ler/gravar a tabela toda.
alter table "User" enable row level security;

-- Cada usuário só pode ver, criar e atualizar o PRÓPRIO perfil (id = seu próprio login).
create policy "Users can view own profile"
  on "User" for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on "User" for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on "User" for update
  using (auth.uid() = id);
