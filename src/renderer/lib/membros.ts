// Etapa 6 — Lista de membros de um servidor.
// ATENÇÃO: depende das políticas de "membros" e "perfis" (já existem, PR #9).
import { supabase } from './supabase'

export type Membro = {
  id: string // id do usuário
  nome: string
  avatarUrl: string | null
  papel: 'dono' | 'membro'
}

type LinhaMembro = {
  papel: 'dono' | 'membro'
  perfil: { id: string; nome: string; avatar_url: string | null } | null
}

/** Membros do servidor, com nome e avatar. Dono primeiro, depois por nome. */
export async function listarMembros(servidorId: string): Promise<Membro[]> {
  const { data, error } = await supabase
    .from('membros')
    .select('papel, perfil:perfis!membros_usuario_id_perfis_fkey ( id, nome, avatar_url )')
    .eq('servidor_id', servidorId)
  if (error) throw new Error(`Erro ao listar membros: ${error.message}`)

  return ((data ?? []) as unknown as LinhaMembro[])
    .filter((linha) => linha.perfil !== null)
    .map((linha) => ({
      id: linha.perfil!.id,
      nome: linha.perfil!.nome,
      avatarUrl: linha.perfil!.avatar_url,
      papel: linha.papel
    }))
    .sort((a, b) =>
      a.papel === b.papel ? a.nome.localeCompare(b.nome, 'pt-BR') : a.papel === 'dono' ? -1 : 1
    )
}
