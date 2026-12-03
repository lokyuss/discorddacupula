-- Segurança da Etapa 4 — políticas da tabela mensagens (lokyuss)
--
-- Regras (combinadas no docs/COMBINADOS.md):
--   * membro do servidor do canal lê as mensagens (o tempo real também usa esta regra);
--   * membro envia mensagem só em nome de si mesmo (autor_id = quem está logado);
--   * editar e apagar ficam para a Etapa 7 (por enquanto ninguém pode).

revoke all on table public.mensagens from anon;
revoke insert, update, delete, truncate, references, trigger on table public.mensagens from authenticated;

grant select on table public.mensagens to authenticated;
-- Só canal e texto. autor_id e criado_em vêm sozinhos dos valores padrão do banco,
-- então ninguém consegue fingir ser outra pessoa nem mudar a hora da mensagem.
grant insert (canal_id, conteudo) on table public.mensagens to authenticated;

create policy "membros leem as mensagens do canal"
  on public.mensagens
  for select
  to authenticated
  using (public.eh_membro_do_canal(canal_id));

create policy "membros enviam mensagens em nome proprio"
  on public.mensagens
  for insert
  to authenticated
  with check (
    autor_id = (select auth.uid())
    and public.eh_membro_do_canal(canal_id)
  );
