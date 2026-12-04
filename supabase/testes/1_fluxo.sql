-- Testes do banco: roda DEPOIS de todas as migrations, como um usuário do app.
-- Se qualquer verificação falhar, o script para com "FALHOU: ..." e o GitHub marca o PR.
--
-- Para acrescentar um teste: use testes.afirmar(condição, 'descrição')
-- ou testes.deve_falhar($$comando$$, 'descrição').

\set ON_ERROR_STOP 1
-- Esconde as linhas de resultado; os "ok: ..." aparecem mesmo assim.
\o /dev/null

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'ana@teste.com', '{"nome":"Ana"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'bob@teste.com', '{"nome":"Bob"}'),
  ('cccccccc-0000-0000-0000-000000000003', 'cid@teste.com', '{"nome":"Cid"}');

select testes.afirmar((select count(*) from public.perfis) = 3, 'cadastro cria o perfil');

-- Daqui em diante, tudo roda como usuário logado do app.
set role authenticated;

-- Etapa 2: perfis ------------------------------------------------------------
select testes.logar('aaaaaaaa-0000-0000-0000-000000000001');
select testes.afirmar((select count(*) from public.perfis) = 3, 'logado vê os perfis');
update public.perfis set nome = 'Ana Clara' where id = auth.uid();
select testes.afirmar((select nome from public.perfis where id = auth.uid()) = 'Ana Clara', 'edita o próprio perfil');
update public.perfis set nome = 'hack' where id = 'bbbbbbbb-0000-0000-0000-000000000002';
select testes.afirmar((select nome from public.perfis where id = 'bbbbbbbb-0000-0000-0000-000000000002') = 'Bob', 'não edita perfil de outro');

-- Etapa 3: servidores, canais e convite -------------------------------------
create temp table t (chave text primary key, valor text);
grant all on t to authenticated;

insert into t select 'servidor', id::text from public.criar_servidor('Cúpula');
insert into t select 'convite', codigo_convite from public.servidores where id = (select valor::uuid from t where chave = 'servidor');
select testes.afirmar((select valor from t where chave = 'convite') ~ '^[A-Z2-9]{8}$', 'código de convite no formato certo');
select testes.afirmar((select count(*) from public.canais) = 2, 'servidor nasce com 2 canais');
insert into t select 'canal_texto', id::text from public.canais where tipo = 'texto';
insert into t select 'canal_voz', id::text from public.canais where tipo = 'voz';
select testes.deve_falhar($$select public.criar_servidor('   ')$$, 'nome de servidor vazio');

select testes.logar('bbbbbbbb-0000-0000-0000-000000000002');
select testes.afirmar((select count(*) from public.servidores) = 0, 'quem não é membro não vê o servidor');
select public.entrar_por_convite(lower((select valor from t where chave = 'convite')));
select public.entrar_por_convite((select valor from t where chave = 'convite'));
select testes.afirmar((select count(*) from public.membros) = 2, 'entrar duas vezes não duplica');
select testes.deve_falhar($$select public.entrar_por_convite('XXXXXXXX')$$, 'convite inválido');
select testes.deve_falhar(
  format($$insert into public.canais (servidor_id, nome, tipo) values (%L, 'x', 'texto')$$, (select valor from t where chave = 'servidor')),
  'membro comum não cria canal');
select testes.deve_falhar(
  format($$select public.trocar_codigo_convite(%L)$$, (select valor from t where chave = 'servidor')),
  'membro comum não troca o convite');

-- Etapa 4: mensagens ---------------------------------------------------------
insert into public.mensagens (canal_id, conteudo) values ((select valor::uuid from t where chave = 'canal_texto'), 'oi');
select testes.afirmar((select autor_id from public.mensagens limit 1) = auth.uid(), 'autor vem do login');
select testes.deve_falhar(
  format($$insert into public.mensagens (canal_id, conteudo) values (%L, 'x')$$, (select valor from t where chave = 'canal_voz')),
  'mensagem em canal de voz');
select testes.deve_falhar(
  format($$insert into public.mensagens (canal_id, conteudo, autor_id) values (%L, 'x', 'aaaaaaaa-0000-0000-0000-000000000001')$$, (select valor from t where chave = 'canal_texto')),
  'mensagem em nome de outro');

select testes.logar('cccccccc-0000-0000-0000-000000000003');
select testes.afirmar((select count(*) from public.mensagens) = 0, 'quem é de fora não lê as mensagens');
select testes.afirmar(public.pode_entrar_na_voz((select valor::uuid from t where chave = 'canal_voz')) is null, 'quem é de fora não entra na voz');

select testes.logar('bbbbbbbb-0000-0000-0000-000000000002');
select testes.afirmar(public.pode_entrar_na_voz((select valor::uuid from t where chave = 'canal_voz')) = 'Bob', 'membro entra na voz');

-- Etapa 6: amizade e conversa direta ----------------------------------------
select testes.logar('aaaaaaaa-0000-0000-0000-000000000001');
insert into t select 'amizade', id::text from public.pedir_amizade('bbbbbbbb-0000-0000-0000-000000000002');
select testes.deve_falhar($$select public.pedir_amizade('cccccccc-0000-0000-0000-000000000003')$$, 'amizade com quem não está em servidor junto');
select testes.deve_falhar(format($$select public.aceitar_amizade(%L)$$, (select valor from t where chave = 'amizade')), 'quem pediu não aceita o próprio pedido');
select testes.logar('bbbbbbbb-0000-0000-0000-000000000002');
select testes.afirmar((public.aceitar_amizade((select valor::uuid from t where chave = 'amizade'))).status = 'aceita', 'quem recebeu aceita');
select testes.afirmar(public.eh_amigo('aaaaaaaa-0000-0000-0000-000000000001'), 'viraram amigos');
insert into t select 'conversa', id::text from public.abrir_conversa('aaaaaaaa-0000-0000-0000-000000000001');
select testes.logar('aaaaaaaa-0000-0000-0000-000000000001');
select testes.afirmar((public.abrir_conversa('bbbbbbbb-0000-0000-0000-000000000002')).id = (select valor::uuid from t where chave = 'conversa'), 'mesma conversa pelos dois lados');
select testes.logar('cccccccc-0000-0000-0000-000000000003');
select testes.afirmar(not public.eh_participante_da_conversa((select valor::uuid from t where chave = 'conversa')), 'quem é de fora não participa da conversa');

-- Quem não está logado -------------------------------------------------------
reset role;
set role anon;
select testes.logar(null);
select testes.deve_falhar($$select count(*) from public.perfis$$, 'deslogado não lê perfis');
select testes.deve_falhar($$select public.criar_servidor('x')$$, 'deslogado não cria servidor');

reset role;
\echo 'TODOS OS TESTES PASSARAM'
