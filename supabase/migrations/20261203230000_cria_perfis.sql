-- Etapa 2 — Contas: tabela de perfis
--
-- Cada conta do Supabase Auth (auth.users) ganha um perfil público com nome e avatar.
-- O perfil é criado automaticamente no cadastro, pelo gatilho no fim deste arquivo.
--
-- SEGURANÇA: o RLS fica LIGADO e SEM políticas, então ninguém lê nem altera a tabela
-- pelo app até o lokyuss criar as políticas numa migration própria (PLANO.md, seção 3).

create table public.perfis (
  id            uuid primary key references auth.users (id) on delete cascade,
  nome          text not null check (char_length(btrim(nome)) between 1 and 32),
  avatar_url    text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Perfil público de cada usuário (nome e avatar).';

alter table public.perfis enable row level security;

-- Mantém atualizado_em em dia a cada alteração.
create function public.marcar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger perfis_marcar_atualizado_em
  before update on public.perfis
  for each row execute function public.marcar_atualizado_em();

-- Cria o perfil quando uma conta nova é cadastrada.
-- O nome vem de options.data.nome, enviado por cadastrar() em src/renderer/lib/auth.ts.
-- Se faltar, usa a parte do e-mail antes do @.
-- "security definer" é necessário porque quem dispara o gatilho é o sistema de login,
-- que não tem permissão de escrever em public.perfis. (Para revisão do lokyuss.)
create function public.criar_perfil_do_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  nome_inicial text;
begin
  nome_inicial := left(btrim(coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'nome'), ''),
    split_part(new.email, '@', 1),
    'usuario'
  )), 32);

  if nome_inicial = '' then
    nome_inicial := 'usuario';
  end if;

  insert into public.perfis (id, nome) values (new.id, nome_inicial);
  return new;
end;
$$;

revoke execute on function public.criar_perfil_do_novo_usuario() from public, anon, authenticated;

create trigger ao_criar_usuario_criar_perfil
  after insert on auth.users
  for each row execute function public.criar_perfil_do_novo_usuario();
