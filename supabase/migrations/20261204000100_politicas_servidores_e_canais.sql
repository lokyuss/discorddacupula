-- Segurança da Etapa 3 — políticas de servidores, membros e canais (lokyuss)
--
-- Regras (combinadas no docs/COMBINADOS.md):
--   servidores: membro lê; ninguém insere pelo app (só via criar_servidor);
--               dono altera nome/ícone e apaga.
--   membros:    membro lê os membros do mesmo servidor; cada um apaga só a própria linha
--               (sair), mas o dono não pode sair; ninguém insere pelo app (só via funções).
--   canais:     membro lê; dono cria, altera e apaga.
--
-- Usa public.eh_membro() e public.eh_dono() (do stydavyd) para evitar recursão infinita.

-- ---------------------------------------------------------------------------
-- Permissões básicas: anon não faz nada; logado só o necessário.
-- ---------------------------------------------------------------------------

revoke all on table public.servidores, public.membros, public.canais from anon;
revoke insert, update, delete, truncate, references, trigger
  on table public.servidores, public.membros, public.canais from authenticated;

grant select on table public.servidores, public.membros, public.canais to authenticated;

-- servidores: dono só troca nome e ícone (dono_id e codigo_convite ficam travados;
-- o código muda só por trocar_codigo_convite).
grant update (nome, icone_url) on table public.servidores to authenticated;
grant delete on table public.servidores to authenticated;

-- membros: só apagar (sair). Entrar é pelas funções.
grant delete on table public.membros to authenticated;

-- canais: criar, renomear/reordenar e apagar. O tipo e o servidor do canal não mudam.
grant insert (servidor_id, nome, tipo, posicao) on table public.canais to authenticated;
grant update (nome, posicao) on table public.canais to authenticated;
grant delete on table public.canais to authenticated;

-- ---------------------------------------------------------------------------
-- servidores
-- ---------------------------------------------------------------------------

create policy "membros leem o servidor"
  on public.servidores
  for select
  to authenticated
  using (public.eh_membro(id));

create policy "dono altera o servidor"
  on public.servidores
  for update
  to authenticated
  using (dono_id = (select auth.uid()))
  with check (dono_id = (select auth.uid()));

create policy "dono apaga o servidor"
  on public.servidores
  for delete
  to authenticated
  using (dono_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- membros
-- ---------------------------------------------------------------------------

create policy "membros veem os membros do mesmo servidor"
  on public.membros
  for select
  to authenticated
  using (public.eh_membro(servidor_id));

create policy "cada um sai do servidor, menos o dono"
  on public.membros
  for delete
  to authenticated
  using (usuario_id = (select auth.uid()) and papel <> 'dono');

-- ---------------------------------------------------------------------------
-- canais
-- ---------------------------------------------------------------------------

create policy "membros leem os canais"
  on public.canais
  for select
  to authenticated
  using (public.eh_membro(servidor_id));

create policy "dono cria canais"
  on public.canais
  for insert
  to authenticated
  with check (public.eh_dono(servidor_id));

create policy "dono altera canais"
  on public.canais
  for update
  to authenticated
  using (public.eh_dono(servidor_id))
  with check (public.eh_dono(servidor_id));

create policy "dono apaga canais"
  on public.canais
  for delete
  to authenticated
  using (public.eh_dono(servidor_id));
