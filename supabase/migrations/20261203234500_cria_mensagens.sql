-- Etapa 4 — Chat em tempo real: tabela de mensagens
--
-- Mensagens só existem em canais de TEXTO (o gatilho abaixo garante isso).
-- O app recebe mensagens novas ao vivo pelo Supabase Realtime (fim do arquivo).
--
-- SEGURANÇA: RLS LIGADO e SEM políticas; as políticas são do lokyuss (PLANO.md, seção 3).
-- O Realtime respeita o RLS: sem política de leitura, ninguém recebe nada ao vivo.

create table public.mensagens (
  id         uuid primary key default gen_random_uuid(),
  canal_id   uuid not null references public.canais (id) on delete cascade,
  -- Liga no perfil para a interface receber nome e avatar junto.
  -- Se a conta for apagada, a mensagem fica, sem autor ("usuário removido").
  autor_id   uuid default auth.uid() references public.perfis (id) on delete set null,
  conteudo   text not null check (char_length(btrim(conteudo)) between 1 and 2000),
  criado_em  timestamptz not null default now(),
  editado_em timestamptz -- usado na Etapa 7 (editar mensagem)
);

comment on table public.mensagens is 'Mensagens dos canais de texto.';

-- Histórico: "as 50 mais recentes deste canal, antes de tal momento".
create index mensagens_canal_criado_em_idx on public.mensagens (canal_id, criado_em desc);
create index mensagens_autor_id_idx on public.mensagens (autor_id);

alter table public.mensagens enable row level security;

-- Recusa mensagem em canal de voz.
create function public.verificar_canal_de_texto()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.canais where id = new.canal_id and tipo = 'texto'
  ) then
    raise exception 'Mensagens só podem ser enviadas em canais de texto.';
  end if;
  return new;
end;
$$;

create trigger mensagens_verificar_canal_de_texto
  before insert or update of canal_id on public.mensagens
  for each row execute function public.verificar_canal_de_texto();

-- Ajuda para as políticas (lokyuss): "o usuário logado é membro do servidor deste canal?"
create function public.eh_membro_do_canal(p_canal_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.canais c
    join public.membros m on m.servidor_id = c.servidor_id
    where c.id = p_canal_id and m.usuario_id = auth.uid()
  );
$$;

revoke execute on function public.eh_membro_do_canal(uuid) from public, anon;
grant  execute on function public.eh_membro_do_canal(uuid) to authenticated;

-- Liga o tempo real (Supabase Realtime) para esta tabela.
alter publication supabase_realtime add table public.mensagens;
