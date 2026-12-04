-- Etapa 7 — Mensagens ricas: arquivos/imagens, reações com emoji, editar e apagar.
-- Vale para as mensagens dos canais (mensagens) e das conversas diretas (mensagens_diretas).
--
-- SEGURANÇA (lokyuss): a tabela nova (reacoes) e o bucket novo (anexos) nascem SEM
-- políticas, e as colunas novas não ganham permissão de escrita. Editar e apagar
-- mensagens também dependem de políticas novas. As sugestões estão no diário do stydavyd.

-- ---------------------------------------------------------------------------
-- Arquivos (Supabase Storage)
-- ---------------------------------------------------------------------------
-- Bucket privado "anexos". Cada arquivo fica numa pasta que diz de onde ele é:
--   canais/<canal_id>/<id aleatório>/<nome do arquivo>
--   conversas/<conversa_id>/<id aleatório>/<nome do arquivo>
-- Para ver um arquivo, o app pede um link temporário (createSignedUrl).
-- Limite: 25 MB por arquivo.

insert into storage.buckets (id, name, public, file_size_limit)
values ('anexos', 'anexos', false, 26214400)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Anexos nas mensagens: lista de { caminho, nome, tipo, tamanho } (até 10).
-- Uma mensagem pode ter só arquivo, sem texto.
-- ---------------------------------------------------------------------------

alter table public.mensagens
  add column anexos jsonb not null default '[]'::jsonb
    check (jsonb_typeof(anexos) = 'array' and jsonb_array_length(anexos) <= 10),
  alter column conteudo set default '',
  drop constraint mensagens_conteudo_check,
  add constraint mensagens_conteudo_check check (
    char_length(conteudo) <= 2000
    and (char_length(btrim(conteudo)) >= 1 or jsonb_array_length(anexos) >= 1)
  );

alter table public.mensagens_diretas
  add column anexos jsonb not null default '[]'::jsonb
    check (jsonb_typeof(anexos) = 'array' and jsonb_array_length(anexos) <= 10),
  alter column conteudo set default '',
  drop constraint mensagens_diretas_conteudo_check,
  add constraint mensagens_diretas_conteudo_check check (
    char_length(conteudo) <= 2000
    and (char_length(btrim(conteudo)) >= 1 or jsonb_array_length(anexos) >= 1)
  );

-- Confere cada anexo: formato certo, arquivo na pasta do canal/conversa da mensagem,
-- e enviado pela própria pessoa (ninguém anexa arquivo de outro lugar ou de outro).
-- security definer para conseguir ler storage.objects. (Revisão: lokyuss.)
create function public.validar_anexos()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  anexo jsonb;
  pasta text;
begin
  if tg_table_name = 'mensagens' then
    pasta := 'canais/' || new.canal_id || '/';
  else
    pasta := 'conversas/' || new.conversa_id || '/';
  end if;

  for anexo in select * from jsonb_array_elements(new.anexos) loop
    if jsonb_typeof(anexo -> 'caminho') <> 'string'
       or jsonb_typeof(anexo -> 'nome') <> 'string'
       or jsonb_typeof(anexo -> 'tipo') <> 'string'
       or jsonb_typeof(anexo -> 'tamanho') <> 'number' then
      raise exception 'Anexo inválido.';
    end if;
    if left(anexo ->> 'caminho', char_length(pasta)) <> pasta then
      raise exception 'Anexo de outro lugar.';
    end if;
    if not exists (
      select 1 from storage.objects o
      where o.bucket_id = 'anexos'
        and o.name = anexo ->> 'caminho'
        and coalesce(o.owner_id, o.owner::text) = auth.uid()::text
    ) then
      raise exception 'Arquivo não encontrado. Envie de novo.';
    end if;
  end loop;
  return new;
end;
$$;

create trigger mensagens_validar_anexos
  before insert on public.mensagens
  for each row when (jsonb_array_length(new.anexos) > 0)
  execute function public.validar_anexos();

create trigger mensagens_diretas_validar_anexos
  before insert on public.mensagens_diretas
  for each row when (jsonb_array_length(new.anexos) > 0)
  execute function public.validar_anexos();

-- ---------------------------------------------------------------------------
-- Editar: só o texto muda; editado_em é marcado sozinho.
-- (Quem pode editar — só o autor — é política do lokyuss.)
-- ---------------------------------------------------------------------------

create function public.marcar_mensagem_editada()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.autor_id is distinct from old.autor_id
     or new.criado_em is distinct from old.criado_em
     or new.anexos is distinct from old.anexos then
    raise exception 'Só o texto da mensagem pode ser editado.';
  end if;
  if new.conteudo is distinct from old.conteudo then
    new.editado_em := now();
  else
    new.editado_em := old.editado_em;
  end if;
  return new;
end;
$$;

create trigger mensagens_marcar_editada
  before update on public.mensagens
  for each row execute function public.marcar_mensagem_editada();

create trigger mensagens_diretas_marcar_editada
  before update on public.mensagens_diretas
  for each row execute function public.marcar_mensagem_editada();

-- ---------------------------------------------------------------------------
-- Reações com emoji
-- ---------------------------------------------------------------------------
-- Uma linha por (mensagem, pessoa, emoji). canal_id / conversa_id são preenchidos
-- sozinhos a partir da mensagem: servem para o tempo real filtrar e para as políticas.

create table public.reacoes (
  id                 uuid primary key default gen_random_uuid(),
  mensagem_id        uuid references public.mensagens (id) on delete cascade,
  mensagem_direta_id uuid references public.mensagens_diretas (id) on delete cascade,
  canal_id           uuid references public.canais (id) on delete cascade,
  conversa_id        uuid references public.conversas (id) on delete cascade,
  usuario_id         uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  emoji              text not null check (char_length(emoji) between 1 and 16),
  criado_em          timestamptz not null default now(),
  check (num_nonnulls(mensagem_id, mensagem_direta_id) = 1)
);

comment on table public.reacoes is 'Reações com emoji em mensagens de canal ou diretas.';

create unique index reacoes_unica_canal
  on public.reacoes (mensagem_id, usuario_id, emoji) where mensagem_id is not null;
create unique index reacoes_unica_direta
  on public.reacoes (mensagem_direta_id, usuario_id, emoji) where mensagem_direta_id is not null;
create index reacoes_canal_id_idx    on public.reacoes (canal_id);
create index reacoes_conversa_id_idx on public.reacoes (conversa_id);

alter table public.reacoes enable row level security;

create function public.preencher_local_da_reacao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.mensagem_id is not null then
    select canal_id into new.canal_id from public.mensagens where id = new.mensagem_id;
    new.conversa_id := null;
  else
    select conversa_id into new.conversa_id from public.mensagens_diretas where id = new.mensagem_direta_id;
    new.canal_id := null;
  end if;
  if new.canal_id is null and new.conversa_id is null then
    raise exception 'Mensagem não encontrada.';
  end if;
  return new;
end;
$$;

create trigger reacoes_preencher_local
  before insert on public.reacoes
  for each row execute function public.preencher_local_da_reacao();

revoke execute on function public.validar_anexos()             from public, anon, authenticated;
revoke execute on function public.preencher_local_da_reacao()  from public, anon, authenticated;

-- Tempo real: edições/remoções de mensagens e reações chegam ao vivo.
alter publication supabase_realtime add table public.reacoes;
