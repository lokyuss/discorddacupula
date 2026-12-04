// Etapa 6 — Amigos e pedidos de amizade.
// Só dá para pedir amizade a quem está em algum servidor com você.
// ATENÇÃO: listar e remover dependem das políticas da tabela "amizades" (parte do lokyuss).
// Pedir e aceitar funcionam antes delas (usam funções do banco).
import { supabase } from './supabase'

export type Pessoa = { id: string; nome: string; avatarUrl: string | null }

export type Amizade = {
  /** id da amizade/pedido (use em aceitarAmizade e removerAmizade). */
  id: string
  pessoa: Pessoa
  status: 'pendente' | 'aceita'
}

export type ListaDeAmigos = {
  amigos: Amizade[]
  /** Pedidos que outras pessoas fizeram para você (dá para aceitar ou recusar). */
  pedidosRecebidos: Amizade[]
  /** Pedidos que você fez e ainda não foram aceitos (dá para cancelar). */
  pedidosEnviados: Amizade[]
}

type LinhaPerfil = { id: string; nome: string; avatar_url: string | null }
type LinhaAmizade = {
  id: string
  status: 'pendente' | 'aceita'
  de: LinhaPerfil | null
  para: LinhaPerfil | null
}

const COLUNAS =
  'id, status, de:perfis!amizades_de_id_fkey ( id, nome, avatar_url ), para:perfis!amizades_para_id_fkey ( id, nome, avatar_url )'

async function meuId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Você precisa estar logado.')
  return id
}

function paraPessoa(p: LinhaPerfil): Pessoa {
  return { id: p.id, nome: p.nome, avatarUrl: p.avatar_url }
}

/** Seus amigos e pedidos pendentes (recebidos e enviados), por nome. */
export async function listarAmigos(): Promise<ListaDeAmigos> {
  const eu = await meuId()
  const { data, error } = await supabase
    .from('amizades')
    .select(COLUNAS)
    .or(`de_id.eq.${eu},para_id.eq.${eu}`)
  if (error) throw new Error(`Erro ao listar amigos: ${error.message}`)

  const lista: ListaDeAmigos = { amigos: [], pedidosRecebidos: [], pedidosEnviados: [] }
  for (const linha of (data ?? []) as unknown as LinhaAmizade[]) {
    if (!linha.de || !linha.para) continue
    const euPedi = linha.de.id === eu
    const item: Amizade = {
      id: linha.id,
      status: linha.status,
      pessoa: paraPessoa(euPedi ? linha.para : linha.de)
    }
    if (linha.status === 'aceita') lista.amigos.push(item)
    else if (euPedi) lista.pedidosEnviados.push(item)
    else lista.pedidosRecebidos.push(item)
  }
  const porNome = (a: Amizade, b: Amizade) => a.pessoa.nome.localeCompare(b.pessoa.nome, 'pt-BR')
  lista.amigos.sort(porNome)
  lista.pedidosRecebidos.sort(porNome)
  lista.pedidosEnviados.sort(porNome)
  return lista
}

/**
 * Pede amizade a alguém (pelo id, ex.: da lista de membros).
 * Se a pessoa já tinha pedido para você, vira amizade na hora.
 * Devolve 'pendente' ou 'aceita'.
 */
export async function pedirAmizade(usuarioId: string): Promise<'pendente' | 'aceita'> {
  const { data, error } = await supabase.rpc('pedir_amizade', { p_usuario_id: usuarioId })
  if (error) throw new Error(error.message)
  return (data as { status: 'pendente' | 'aceita' }).status
}

/** Aceita um pedido que você recebeu. */
export async function aceitarAmizade(amizadeId: string): Promise<void> {
  const { error } = await supabase.rpc('aceitar_amizade', { p_amizade_id: amizadeId })
  if (error) throw new Error(error.message)
}

/** Recusa um pedido recebido, cancela um pedido enviado ou desfaz uma amizade. */
export async function removerAmizade(amizadeId: string): Promise<void> {
  const { error } = await supabase.from('amizades').delete().eq('id', amizadeId)
  if (error) throw new Error(`Erro ao remover: ${error.message}`)
}

/**
 * Avisa quando chega um pedido novo, alguém aceita ou desfaz uma amizade.
 * Bom para recarregar `listarAmigos()`. Devolve função para parar de ouvir.
 */
export function ouvirAmizades(aoMudar: () => void): () => void {
  const canal = supabase
    .channel('amizades:minhas')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'amizades' }, () => aoMudar())
    .subscribe()
  return () => {
    void supabase.removeChannel(canal)
  }
}
