// Etapa 7 — Reações com emoji (canais e mensagens diretas).
// ATENÇÃO: depende das políticas da tabela "reacoes" (parte do lokyuss).
import { supabase } from './supabase'
import { resumirReacoes, type ResumoDeReacao } from './mensagens'

export type { ResumoDeReacao }

type Tipo = 'canal' | 'conversa'

async function meuId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Você precisa estar logado.')
  return id
}

function colunaDaMensagem(tipo: Tipo): 'mensagem_id' | 'mensagem_direta_id' {
  return tipo === 'canal' ? 'mensagem_id' : 'mensagem_direta_id'
}

/**
 * Põe ou tira a sua reação (clicou uma vez, põe; clicou de novo, tira).
 * `tipo`: 'canal' para mensagens de canal, 'conversa' para mensagens diretas.
 * Devolve true se a reação ficou, false se saiu.
 */
export async function alternarReacao(
  mensagemId: string,
  emoji: string,
  tipo: Tipo = 'canal'
): Promise<boolean> {
  const eu = await meuId()
  const coluna = colunaDaMensagem(tipo)

  const { data: apagadas, error: erroApagar } = await supabase
    .from('reacoes')
    .delete()
    .eq(coluna, mensagemId)
    .eq('usuario_id', eu)
    .eq('emoji', emoji)
    .select('id')
  if (erroApagar) throw new Error(`Erro na reação: ${erroApagar.message}`)
  if ((apagadas ?? []).length > 0) return false

  const { error } = await supabase.from('reacoes').insert({ [coluna]: mensagemId, emoji })
  if (error) throw new Error(`Erro na reação: ${error.message}`)
  return true
}

/**
 * Reações atuais de várias mensagens (ex.: as que estão na tela), por id da mensagem.
 * Use depois de `ouvirReacoes` avisar que algo mudou.
 */
export async function buscarReacoes(
  mensagemIds: string[],
  tipo: Tipo = 'canal'
): Promise<Map<string, ResumoDeReacao[]>> {
  const resultado = new Map<string, ResumoDeReacao[]>()
  if (mensagemIds.length === 0) return resultado
  const eu = await meuId()
  const coluna = colunaDaMensagem(tipo)

  const { data, error } = await supabase
    .from('reacoes')
    .select(`${coluna}, emoji, usuario_id`)
    .in(coluna, mensagemIds)
  if (error) throw new Error(`Erro ao buscar reações: ${error.message}`)

  const porMensagem = new Map<string, { emoji: string; usuario_id: string }[]>()
  for (const linha of (data ?? []) as unknown as Record<string, string>[]) {
    const id = linha[coluna]
    if (!id) continue
    const lista = porMensagem.get(id) ?? []
    lista.push({ emoji: linha['emoji'] ?? '', usuario_id: linha['usuario_id'] ?? '' })
    porMensagem.set(id, lista)
  }
  for (const id of mensagemIds) {
    resultado.set(id, resumirReacoes(porMensagem.get(id) ?? [], eu))
  }
  return resultado
}

/**
 * Avisa quando alguém põe ou tira reação no canal (ou na conversa).
 * Quando avisar, chame `buscarReacoes` com os ids das mensagens que estão na tela.
 * Devolve função para parar de ouvir.
 */
export function ouvirReacoes(
  canalOuConversaId: string,
  aoMudar: () => void,
  tipo: Tipo = 'canal'
): () => void {
  const filtro = tipo === 'canal' ? `canal_id=eq.${canalOuConversaId}` : `conversa_id=eq.${canalOuConversaId}`
  const canal = supabase
    .channel(`reacoes:${canalOuConversaId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reacoes', filter: filtro }, () =>
      aoMudar()
    )
    // Remoções não podem ser filtradas no Supabase: chegam todas.
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'reacoes' }, () => aoMudar())
    .subscribe()
  return () => {
    void supabase.removeChannel(canal)
  }
}
