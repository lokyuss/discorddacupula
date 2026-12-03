-- Etapa 5 — Voz e tela: quem pode entrar numa sala de voz
--
-- Usada pela função "livekit-token" (supabase/functions/livekit-token) antes de dar o
-- passe do LiveKit. Responde se o usuário logado é membro do servidor do canal E se o
-- canal é de voz. Devolve o nome do usuário (do perfil) para aparecer na chamada,
-- ou null se ele não pode entrar.
--
-- É security definer para funcionar mesmo antes das políticas de RLS. (Revisão: lokyuss.)

create function public.pode_entrar_na_voz(p_canal_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.nome
  from public.canais c
  join public.membros m on m.servidor_id = c.servidor_id and m.usuario_id = auth.uid()
  join public.perfis p on p.id = m.usuario_id
  where c.id = p_canal_id and c.tipo = 'voz';
$$;

revoke execute on function public.pode_entrar_na_voz(uuid) from public, anon;
grant  execute on function public.pode_entrar_na_voz(uuid) to authenticated;
