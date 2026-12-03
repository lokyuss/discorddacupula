-- Segurança da Etapa 2 — políticas da tabela perfis (lokyuss)
--
-- Regras (combinadas no docs/COMBINADOS.md):
--   * qualquer usuário LOGADO lê os perfis (para ver nome e avatar dos outros);
--   * cada um altera SÓ o próprio perfil, e só nome e avatar;
--   * ninguém insere nem apaga pelo app (o gatilho de cadastro e o "on delete cascade" cuidam disso).

-- Quem não está logado (anon) não tem nada a fazer nesta tabela.
revoke all on table public.perfis from anon;

-- Logado: tira tudo que não é leitura e devolve só a edição de nome e avatar.
-- (Permissão por coluna: mesmo com a política, ninguém consegue mexer em id ou criado_em.)
revoke insert, update, delete, truncate, references, trigger on table public.perfis from authenticated;
grant select on table public.perfis to authenticated;
grant update (nome, avatar_url) on table public.perfis to authenticated;

create policy "logados leem perfis"
  on public.perfis
  for select
  to authenticated
  using (true);

create policy "cada um altera o proprio perfil"
  on public.perfis
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
