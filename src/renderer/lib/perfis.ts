// Etapa 2 — Contas: perfil (nome e avatar).
// ATENÇÃO: estas funções só funcionam depois que as políticas de RLS da tabela
// "perfis" existirem (parte do lokyuss). Sem elas, o banco bloqueia tudo.
import { supabase } from './supabase'

export type Perfil = {
  id: string
  nome: string
  avatarUrl: string | null
}

type LinhaPerfil = {
  id: string
  nome: string
  avatar_url: string | null
}

function paraPerfil(linha: LinhaPerfil): Perfil {
  return { id: linha.id, nome: linha.nome, avatarUrl: linha.avatar_url }
}

/** Nome e avatar de um usuário. Devolve null se o perfil não existir ou não for visível. */
export async function buscarPerfil(id: string): Promise<Perfil | null> {
  const { data, error } = await supabase
    .from('perfis')
    .select('id, nome, avatar_url')
    .eq('id', id)
    .maybeSingle<LinhaPerfil>()
  if (error) throw new Error(`Erro ao buscar perfil: ${error.message}`)
  return data ? paraPerfil(data) : null
}

/** Muda o nome e/ou o avatar do usuário logado. Devolve o perfil atualizado. */
export async function atualizarMeuPerfil(mudancas: {
  nome?: string
  avatarUrl?: string | null
}): Promise<Perfil> {
  const { data: sessao } = await supabase.auth.getSession()
  const id = sessao.session?.user.id
  if (!id) throw new Error('Você precisa estar logado.')

  const campos: { nome?: string; avatar_url?: string | null } = {}
  if (mudancas.nome !== undefined) {
    const nome = mudancas.nome.trim()
    if (nome.length < 1 || nome.length > 32) {
      throw new Error('O nome precisa ter entre 1 e 32 caracteres.')
    }
    campos.nome = nome
  }
  if (mudancas.avatarUrl !== undefined) campos.avatar_url = mudancas.avatarUrl

  const { data, error } = await supabase
    .from('perfis')
    .update(campos)
    .eq('id', id)
    .select('id, nome, avatar_url')
    .single<LinhaPerfil>()
  if (error) throw new Error(`Erro ao atualizar perfil: ${error.message}`)
  return paraPerfil(data)
}
