-- Etapa 6 — Social: lista de membros, amigos e mensagens diretas.
-- (Quem está online usa o Presence do Supabase Realtime, que não precisa de tabela.)
--
-- SEGURANÇA: as tabelas novas ficam com RLS LIGADO e SEM políticas. As políticas são
-- do lokyuss (PLANO.md, seção 3). As funções "security definer" ficam para revisão dele.
--
-- Regra de negócio: só dá para pedir amizade ou abrir conversa direta com quem está
-- em algum servidor com você (ou, para conversa, com quem já é seu amigo).

-- ---------------------------------------------------------------------------
-- Membros: ligação com perfis, para a lista de membros vir com nome e avatar.
-- ---------------------------------------------------------------------------

alter table public.membros
  add constraint membros_usuario_id_perfis_fkey
  foreign key (usuario_id) references public.perfis (id) on delete cascade;

-- ---------------------------------------------------------------------------
-- Amizades
-- ---------------------------------------------------------------------------

create table public.amizades (
  id        uuid primary key default gen_random_uuid(),
  de_id     uuid not null references public.perfis (id) on delete cascade, -- quem pediu
  para_id   uuid not null references public.perfis (id) on delete cascade, -- quem recebeu
  status    text not null default 'pendente' check (status in ('pendente', 'aceita')),
  criado_em timestamptz not null default now(),
  aceito_em timestamptz,
  check (de_id <> para_id)
);

comment on table public.amizades is 'Pedidos de amizade (pendente) e amizades (aceita).';

-- Um registro por par de pessoas, não importa quem pediu.
create unique index amizades_par_unico
  on public.amizades (least(de_id, para_id), greatest(de_id, para_id));
create index amizades_de_id_idx   on public.amizades (de_id);
create index amizades_para_id_idx on public.amizades (para_id);

alter table public.amizades enable row level security;

-- ---------------------------------------------------------------------------
-- Conversas diretas (DM) e suas mensagens
-- ---------------------------------------------------------------------------

create table public.conversas (
  id        uuid primary key default gen_random_uuid(),
  usuario_a uuid not null references public.perfis (id) on delete cascade,
  usuario_b uuid not null references public.perfis (id) on delete cascade,
  criado_em timestamptz not null default now(),
  check (usuario_a < usuario_b), -- sempre na mesma ordem: um par = uma conversa
  unique (usuario_a, usuario_b)
);

comment on table public.conversas is 'Conversa direta (DM) entre duas pessoas.';

create index conversas_usuario_b_idx on public.conversas (usuario_b);

create table public.mensagens_diretas (
  id          uuid primary key default gen_random_uuid(),
  conversa_id uuid not null references public.conversas (id) on delete cascade,
  autor_id    uuid default auth.uid() references public.perfis (id) on delete set null,
  conteudo    text not null check (char_length(btrim(conteudo)) between 1 and 2000),
  criado_em   timestamptz not null default now(),
  editado_em  timestamptz -- Etapa 7
);

comment on table public.mensagens_diretas is 'Mensagens das conversas diretas.';

create index mensagens_diretas_conversa_criado_em_idx
  on public.mensagens_diretas (conversa_id, criado_em desc);

alter table public.conversas         enable row level security;
alter table public.mensagens_diretas enable row level security;

alter publication supabase_realtime add table public.mensagens_diretas;
alter publication supabase_realtime add table public.amizades;

-- ---------------------------------------------------------------------------
-- Ajudas (também servem para as políticas do lokyuss)
-- ---------------------------------------------------------------------------

-- "Eu e essa pessoa estamos em algum servidor juntos?"
create function public.compartilha_servidor(p_usuario_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.membros eu
    join public.membros outro on outro.servidor_id = eu.servidor_id
    where eu.usuario_id = auth.uid() and outro.usuario_id = p_usuario_id
  );
$$;

-- "Essa pessoa é minha amiga (amizade aceita)?"
create function public.eh_amigo(p_usuario_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.amizades
    where status = 'aceita'
      and least(de_id, para_id) = least(auth.uid(), p_usuario_id)
      and greatest(de_id, para_id) = greatest(auth.uid(), p_usuario_id)
  );
$$;

-- "Eu participo desta conversa direta?"
create function public.eh_participante_da_conversa(p_conversa_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversas
    where id = p_conversa_id and auth.uid() in (usuario_a, usuario_b)
  );
$$;

-- ---------------------------------------------------------------------------
-- pedir_amizade: cria o pedido. Se a outra pessoa já tinha pedido para você,
-- vira amizade na hora. Se já existe pedido/amizade, só devolve o que existe.
-- ---------------------------------------------------------------------------

create function public.pedir_amizade(p_usuario_id uuid)
returns public.amizades
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  existente public.amizades;
begin
  if eu is null then
    raise exception 'Você precisa estar logado.';
  end if;
  if p_usuario_id is null or p_usuario_id = eu then
    raise exception 'Escolha outra pessoa.';
  end if;

  select * into existente from public.amizades
  where least(de_id, para_id) = least(eu, p_usuario_id)
    and greatest(de_id, para_id) = greatest(eu, p_usuario_id);

  if found then
    if existente.status = 'pendente' and existente.para_id = eu then
      update public.amizades
      set status = 'aceita', aceito_em = now()
      where id = existente.id
      returning * into existente;
    end if;
    return existente;
  end if;

  if not public.compartilha_servidor(p_usuario_id) then
    raise exception 'Só dá para adicionar quem está em algum servidor com você.';
  end if;

  insert into public.amizades (de_id, para_id) values (eu, p_usuario_id)
  returning * into existente;
  return existente;
end;
$$;

-- aceitar_amizade: só quem RECEBEU o pedido pode aceitar.
create function public.aceitar_amizade(p_amizade_id uuid)
returns public.amizades
language plpgsql
security definer
set search_path = ''
as $$
declare
  resultado public.amizades;
begin
  if auth.uid() is null then
    raise exception 'Você precisa estar logado.';
  end if;

  update public.amizades
  set status = 'aceita', aceito_em = now()
  where id = p_amizade_id and para_id = auth.uid() and status = 'pendente'
  returning * into resultado;

  if not found then
    raise exception 'Pedido de amizade não encontrado.';
  end if;
  return resultado;
end;
$$;

-- ---------------------------------------------------------------------------
-- abrir_conversa: devolve a conversa direta com a pessoa, criando se não existir.
-- Precisa ser amigo OU estar num servidor junto.
-- ---------------------------------------------------------------------------

create function public.abrir_conversa(p_usuario_id uuid)
returns public.conversas
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  a uuid;
  b uuid;
  resultado public.conversas;
begin
  if eu is null then
    raise exception 'Você precisa estar logado.';
  end if;
  if p_usuario_id is null or p_usuario_id = eu then
    raise exception 'Escolha outra pessoa.';
  end if;

  a := least(eu, p_usuario_id);
  b := greatest(eu, p_usuario_id);

  select * into resultado from public.conversas where usuario_a = a and usuario_b = b;
  if found then
    return resultado;
  end if;

  if not (public.eh_amigo(p_usuario_id) or public.compartilha_servidor(p_usuario_id)) then
    raise exception 'Só dá para conversar com amigos ou com quem está num servidor com você.';
  end if;

  insert into public.conversas (usuario_a, usuario_b) values (a, b)
  on conflict (usuario_a, usuario_b) do nothing;
  select * into resultado from public.conversas where usuario_a = a and usuario_b = b;
  return resultado;
end;
$$;

-- ---------------------------------------------------------------------------
-- Permissões das funções: só usuários logados.
-- ---------------------------------------------------------------------------

revoke execute on function public.compartilha_servidor(uuid)        from public, anon;
revoke execute on function public.eh_amigo(uuid)                    from public, anon;
revoke execute on function public.eh_participante_da_conversa(uuid) from public, anon;
revoke execute on function public.pedir_amizade(uuid)               from public, anon;
revoke execute on function public.aceitar_amizade(uuid)             from public, anon;
revoke execute on function public.abrir_conversa(uuid)              from public, anon;

grant execute on function public.compartilha_servidor(uuid)        to authenticated;
grant execute on function public.eh_amigo(uuid)                    to authenticated;
grant execute on function public.eh_participante_da_conversa(uuid) to authenticated;
grant execute on function public.pedir_amizade(uuid)               to authenticated;
grant execute on function public.aceitar_amizade(uuid)             to authenticated;
grant execute on function public.abrir_conversa(uuid)              to authenticated;
