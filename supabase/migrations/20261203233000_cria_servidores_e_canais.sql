-- Etapa 3 — Servidores e canais
--
-- Tabelas: servidores, membros (quem está em cada servidor) e canais (texto ou voz).
--
-- SEGURANÇA: as três tabelas ficam com RLS LIGADO e SEM políticas. As políticas são
-- do lokyuss (PLANO.md, seção 3). As funções "security definer" abaixo passam por cima
-- do RLS de propósito, para operações que precisam disso; todas ficam para revisão dele.

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table public.servidores (
  id             uuid primary key default gen_random_uuid(),
  nome           text not null check (char_length(btrim(nome)) between 1 and 50),
  icone_url      text,
  dono_id        uuid not null references auth.users (id) on delete cascade,
  codigo_convite text not null unique check (codigo_convite ~ '^[A-Z2-9]{8}$'),
  criado_em      timestamptz not null default now()
);

comment on table public.servidores is 'Servidores (grupos) do app.';

create table public.membros (
  servidor_id uuid not null references public.servidores (id) on delete cascade,
  usuario_id  uuid not null references auth.users (id) on delete cascade,
  papel       text not null default 'membro' check (papel in ('dono', 'membro')),
  entrou_em   timestamptz not null default now(),
  primary key (servidor_id, usuario_id)
);

comment on table public.membros is 'Quem participa de cada servidor e com qual papel.';

-- Busca rápida de "em quais servidores eu estou".
create index membros_usuario_id_idx on public.membros (usuario_id);

create table public.canais (
  id          uuid primary key default gen_random_uuid(),
  servidor_id uuid not null references public.servidores (id) on delete cascade,
  nome        text not null check (char_length(btrim(nome)) between 1 and 32),
  tipo        text not null check (tipo in ('texto', 'voz')),
  posicao     integer not null default 0,
  criado_em   timestamptz not null default now()
);

comment on table public.canais is 'Canais de texto e de voz de cada servidor.';

create index canais_servidor_id_idx on public.canais (servidor_id, posicao);

alter table public.servidores enable row level security;
alter table public.membros    enable row level security;
alter table public.canais     enable row level security;

-- ---------------------------------------------------------------------------
-- Código de convite: 8 caracteres sem letras/números confundíveis (sem I, O, 0, 1).
-- Usa gen_random_uuid(), que é aleatório de verdade, para o código não ser adivinhável.
-- ---------------------------------------------------------------------------

create function public.gerar_codigo_convite()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alfabeto constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- 32 caracteres
  bytes bytea;
  codigo text;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    codigo := '';
    for i in 0..7 loop
      codigo := codigo || substr(alfabeto, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.servidores where codigo_convite = codigo);
  end loop;
  return codigo;
end;
$$;

revoke execute on function public.gerar_codigo_convite() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Ajuda para as políticas (lokyuss): "o usuário logado é membro deste servidor?"
-- É security definer para evitar recursão infinita quando uma política da tabela
-- membros precisa consultar a própria tabela membros.
-- ---------------------------------------------------------------------------

create function public.eh_membro(p_servidor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.membros
    where servidor_id = p_servidor_id and usuario_id = auth.uid()
  );
$$;

create function public.eh_dono(p_servidor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.servidores
    where id = p_servidor_id and dono_id = auth.uid()
  );
$$;

revoke execute on function public.eh_membro(uuid) from public, anon;
revoke execute on function public.eh_dono(uuid)   from public, anon;
grant  execute on function public.eh_membro(uuid) to authenticated;
grant  execute on function public.eh_dono(uuid)   to authenticated;

-- ---------------------------------------------------------------------------
-- criar_servidor: cria o servidor, coloca quem criou como dono e já cria
-- os canais padrão "geral" (texto) e "Geral" (voz). Tudo ou nada.
-- ---------------------------------------------------------------------------

create function public.criar_servidor(p_nome text)
returns public.servidores
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  novo public.servidores;
begin
  if eu is null then
    raise exception 'Você precisa estar logado.';
  end if;
  if p_nome is null or char_length(btrim(p_nome)) not between 1 and 50 then
    raise exception 'O nome do servidor precisa ter entre 1 e 50 caracteres.';
  end if;

  insert into public.servidores (nome, dono_id, codigo_convite)
  values (btrim(p_nome), eu, public.gerar_codigo_convite())
  returning * into novo;

  insert into public.membros (servidor_id, usuario_id, papel)
  values (novo.id, eu, 'dono');

  insert into public.canais (servidor_id, nome, tipo, posicao) values
    (novo.id, 'geral', 'texto', 0),
    (novo.id, 'Geral', 'voz',   0);

  return novo;
end;
$$;

-- ---------------------------------------------------------------------------
-- entrar_por_convite: entra no servidor do código. Precisa de security definer
-- porque quem ainda não é membro não enxerga o servidor.
-- Se já for membro, só devolve o servidor.
-- ---------------------------------------------------------------------------

create function public.entrar_por_convite(p_codigo text)
returns public.servidores
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  alvo public.servidores;
begin
  if eu is null then
    raise exception 'Você precisa estar logado.';
  end if;

  select * into alvo
  from public.servidores
  where codigo_convite = upper(btrim(coalesce(p_codigo, '')));

  if not found then
    raise exception 'Código de convite inválido.';
  end if;

  insert into public.membros (servidor_id, usuario_id, papel)
  values (alvo.id, eu, 'membro')
  on conflict (servidor_id, usuario_id) do nothing;

  return alvo;
end;
$$;

-- ---------------------------------------------------------------------------
-- trocar_codigo_convite: gera um código novo (o antigo deixa de funcionar).
-- Só o dono pode.
-- ---------------------------------------------------------------------------

create function public.trocar_codigo_convite(p_servidor_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  novo_codigo text;
begin
  if auth.uid() is null then
    raise exception 'Você precisa estar logado.';
  end if;
  if not public.eh_dono(p_servidor_id) then
    raise exception 'Só o dono do servidor pode trocar o código de convite.';
  end if;

  novo_codigo := public.gerar_codigo_convite();
  update public.servidores set codigo_convite = novo_codigo where id = p_servidor_id;
  return novo_codigo;
end;
$$;

revoke execute on function public.criar_servidor(text)           from public, anon;
revoke execute on function public.entrar_por_convite(text)       from public, anon;
revoke execute on function public.trocar_codigo_convite(uuid)    from public, anon;
grant  execute on function public.criar_servidor(text)           to authenticated;
grant  execute on function public.entrar_por_convite(text)       to authenticated;
grant  execute on function public.trocar_codigo_convite(uuid)    to authenticated;
