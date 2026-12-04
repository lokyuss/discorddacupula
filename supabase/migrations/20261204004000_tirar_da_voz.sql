-- Tirar da sala de voz quem sai do servidor
--
-- Problema: o passe do LiveKit (função livekit-token) só é conferido na hora de entrar.
-- Quem sai do servidor (ou é tirado dele, ou apaga a conta) continuaria na chamada.
--
-- Solução: quando uma linha de "membros" é apagada, o banco avisa a Edge Function
-- "tirar-da-voz", que pede ao LiveKit para desconectar a pessoa das salas de voz
-- daquele servidor. Quando um canal de voz é apagado (ou o servidor inteiro), a sala
-- do LiveKit é fechada e todo mundo sai dela.
--
-- O aviso usa a extensão pg_net (pedido HTTP feito pelo próprio banco). Ele só é
-- enviado DEPOIS que a transação termina com sucesso, e nunca impede a pessoa de sair:
-- se algo falhar, o banco só registra um aviso no log.
--
-- Configuração (uma vez, no SQL Editor; NÃO vai para o Git), dois segredos no Vault:
--   select vault.create_secret('https://SEU-PROJETO.supabase.co/functions/v1/tirar-da-voz', 'tirar_da_voz_url');
--   select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'tirar_da_voz_segredo');
-- O mesmo valor de "tirar_da_voz_segredo" vai em Edge Functions > Secrets como
-- TIRAR_DA_VOZ_SEGREDO. Sem os dois segredos, nada é enviado (e nada quebra).
--
-- Revisão de segurança: lokyuss (PLANO.md, seção 3).

-- pg_net: no Supabase vem como extensão; nos testes, a imitação já cria o esquema "net".
do $$
begin
  if not exists (select 1 from pg_namespace where nspname = 'net') then
    create extension pg_net;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Envia o aviso para a Edge Function. Uso interno dos gatilhos abaixo.
-- ---------------------------------------------------------------------------

create function public.avisar_tirar_da_voz(p_aviso jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_segredo text;
begin
  select decrypted_secret into v_url
  from vault.decrypted_secrets where name = 'tirar_da_voz_url';
  select decrypted_secret into v_segredo
  from vault.decrypted_secrets where name = 'tirar_da_voz_segredo';

  if v_url is null or v_segredo is null then
    raise warning 'tirar-da-voz: faltam os segredos tirar_da_voz_url/tirar_da_voz_segredo no Vault; aviso não enviado.';
    return;
  end if;

  perform net.http_post(
    url := v_url,
    body := p_aviso,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-segredo', v_segredo
    )
  );
exception when others then
  -- Nunca impedir a saída do servidor por causa do aviso.
  raise warning 'tirar-da-voz: não foi possível enviar o aviso: %', sqlerrm;
end;
$$;

revoke execute on function public.avisar_tirar_da_voz(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Gatilho 1: alguém deixou de ser membro → tirar das salas de voz do servidor.
-- Vale para: sair do servidor, ser removido, apagar a conta.
-- ---------------------------------------------------------------------------

create function public.tirar_da_voz_quem_saiu()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_salas jsonb;
begin
  select jsonb_agg(c.id) into v_salas
  from public.canais c
  where c.servidor_id = old.servidor_id and c.tipo = 'voz';

  -- Sem canal de voz (ou o servidor inteiro sendo apagado e os canais já foram):
  -- nada a fazer aqui; o gatilho 2 fecha as salas.
  if v_salas is not null then
    perform public.avisar_tirar_da_voz(jsonb_build_object(
      'acao', 'remover',
      'usuarioId', old.usuario_id,
      'salas', v_salas
    ));
  end if;
  return old;
end;
$$;

revoke execute on function public.tirar_da_voz_quem_saiu() from public, anon, authenticated;

create trigger tirar_da_voz_quem_saiu
  after delete on public.membros
  for each row execute function public.tirar_da_voz_quem_saiu();

-- ---------------------------------------------------------------------------
-- Gatilho 2: canal de voz apagado (sozinho ou junto com o servidor) → fechar a sala.
-- ---------------------------------------------------------------------------

create function public.fechar_sala_do_canal_apagado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.tipo = 'voz' then
    perform public.avisar_tirar_da_voz(jsonb_build_object(
      'acao', 'fechar',
      'salas', jsonb_build_array(old.id)
    ));
  end if;
  return old;
end;
$$;

revoke execute on function public.fechar_sala_do_canal_apagado() from public, anon, authenticated;

create trigger fechar_sala_do_canal_apagado
  after delete on public.canais
  for each row execute function public.fechar_sala_do_canal_apagado();
