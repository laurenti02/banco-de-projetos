-- Rode este SQL no painel do Supabase: SQL Editor > New query > colar tudo > Run

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null,
  descricao text,
  status text not null default 'nao_iniciado'
    check (status in ('nao_iniciado', 'em_andamento', 'pausado', 'concluido')),
  prioridade text not null default 'media'
    check (prioridade in ('alta', 'media', 'baixa')),
  prazo date,
  created_at timestamptz not null default now()
);

-- Ativa a segurança por linha: sem isso, qualquer pessoa logada veria tudo.
alter table public.projects enable row level security;

-- Cada pessoa só pode LER os próprios projetos.
create policy "select_own_projects"
  on public.projects for select
  using (auth.uid() = user_id);

-- Cada pessoa só pode CRIAR projetos vinculados a ela mesma.
create policy "insert_own_projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

-- Cada pessoa só pode ATUALIZAR os próprios projetos.
create policy "update_own_projects"
  on public.projects for update
  using (auth.uid() = user_id);

-- Cada pessoa só pode EXCLUIR os próprios projetos.
create policy "delete_own_projects"
  on public.projects for delete
  using (auth.uid() = user_id);

-- Acelera as buscas de cada usuário.
create index if not exists projects_user_id_idx on public.projects (user_id);
