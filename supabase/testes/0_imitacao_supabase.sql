-- Imitação mínima do Supabase para testar as migrations num PostgreSQL comum.
-- Roda ANTES das migrations. Não vai para o Supabase de verdade.
--
-- Imita: os papéis anon/authenticated, auth.users e auth.uid() (o usuário logado vem de
-- "request.jwt.claim.sub"), storage.buckets/objects e a publicação do tempo real.

create role anon;
create role authenticated;

create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb
);
create function auth.uid() returns uuid
language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated;

create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
create table storage.objects (
  id uuid default gen_random_uuid(),
  bucket_id text,
  name text,
  owner uuid,
  owner_id text
);

grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;

create publication supabase_realtime;

-- pg_net (pedidos HTTP do banco): em vez de enviar, guarda o pedido numa tabela.
create schema net;
create table net.pedidos (id bigserial primary key, url text, corpo jsonb, cabecalhos jsonb);
create function net.http_post(
  url text, body jsonb default '{}', params jsonb default '{}',
  headers jsonb default '{"Content-Type": "application/json"}', timeout_milliseconds integer default 5000
) returns bigint
language sql as $$ insert into net.pedidos (url, corpo, cabecalhos) values (url, body, headers) returning id $$;

-- Vault (segredos do banco): uma tabela simples com os segredos já abertos.
create schema vault;
create table vault.decrypted_secrets (name text primary key, decrypted_secret text);

-- Ajudas dos testes ---------------------------------------------------------

create schema testes;
grant usage on schema testes to anon, authenticated;

-- Falha o teste se a condição for falsa.
create function testes.afirmar(condicao boolean, descricao text) returns void
language plpgsql as $$
begin
  if condicao is not true then
    raise exception 'FALHOU: %', descricao;
  end if;
  raise notice 'ok: %', descricao;
end $$;

-- Roda um comando que TEM que dar erro (ex.: algo que a segurança deve barrar).
create function testes.deve_falhar(comando text, descricao text) returns void
language plpgsql as $$
begin
  begin
    execute comando;
  exception when others then
    raise notice 'ok: % (erro esperado: %)', descricao, sqlerrm;
    return;
  end;
  raise exception 'FALHOU: % (deveria ter dado erro)', descricao;
end $$;

-- Troca o "usuário logado".
create function testes.logar(usuario uuid) returns void
language sql as $$ select set_config('request.jwt.claim.sub', coalesce(usuario::text, ''), false) $$;

grant execute on all functions in schema testes to anon, authenticated;
