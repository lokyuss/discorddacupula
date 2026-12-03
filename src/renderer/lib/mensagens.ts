// Etapa 4 — Chat em tempo real.
// Funções combinadas em docs/COMBINADOS.md. Todas lançam Error com mensagem em
// português; a interface só precisa mostrar error.message.
//
// ATENÇÃO: dependem das políticas de RLS de "mensagens" e "perfis" (parte do lokyuss).
// Sem elas, o histórico vem vazio e nada chega ao vivo.
import { supabase } from './supabase'

export type Mensagem = {
  id: string
  canalId: string
  conteudo: string
  criadoEm: string // data/hora no formato ISO, ex.: "2026-12-03T23:45:00.000Z"
  editadoEm: string | null
  /** null quando a conta do autor foi apagada ("usuário removido"). */
  autor: { id: string; nome: string; avatarUrl: string | null } | null
}

type LinhaMensagem = {
  id: string
  canal_id: string
  conteudo: string
  criado_em: string
  editado_em: string | null
  autor: { id: string; nome: string; avatar_url: string | null } | null
}

const COLUNAS = 'id, canal_id, conteudo, criado_em, editado_em, autor:perfis ( id, nome, avatar_url )'

export const LIMITE_PADRAO = 50

function paraMensagem(linha: LinhaMensagem): Mensagem {
  return {
    id: linha.id,
    canalId: linha.canal_id,
    conteudo: linha.conteudo,
    criadoEm: linha.criado_em,
    editadoEm: linha.editado_em,
    autor: linha.autor
      ? { id: linha.autor.id, nome: linha.autor.nome, avatarUrl: linha.autor.avatar_url }
      : null
  }
}

/**
 * Histórico do canal, da mais antiga para a mais nova (pronto para mostrar na tela).
 * Para carregar mais ao rolar para cima, passe `antesDe` = `criadoEm` da mensagem mais
 * antiga que já está na tela. Se vier menos que `limite`, acabou o histórico.
 */
export async function listarMensagens(
  canalId: string,
  opcoes: { antesDe?: string; limite?: number } = {}
): Promise<Mensagem[]> {
  const limite = opcoes.limite ?? LIMITE_PADRAO
  // Filtros (eq, lt) precisam vir antes de order/limit no supabase-js.
  let consulta = supabase.from('mensagens').select(COLUNAS).eq('canal_id', canalId)
  if (opcoes.antesDe) consulta = consulta.lt('criado_em', opcoes.antesDe)

  const { data, error } = await consulta.order('criado_em', { ascending: false }).limit(limite)
  if (error) throw new Error(`Erro ao carregar mensagens: ${error.message}`)
  return ((data ?? []) as unknown as LinhaMensagem[]).map(paraMensagem).reverse()
}

/**
 * Envia uma mensagem e devolve ela pronta.
 * Ela também vai chegar por `ouvirMensagens`; use o `id` para não mostrar duas vezes.
 */
export async function enviarMensagem(canalId: string, texto: string): Promise<Mensagem> {
  const conteudo = texto.trim()
  if (conteudo.length < 1) throw new Error('A mensagem está vazia.')
  if (conteudo.length > 2000) throw new Error('A mensagem pode ter no máximo 2000 caracteres.')

  const { data, error } = await supabase
    .from('mensagens')
    .insert({ canal_id: canalId, conteudo })
    .select(COLUNAS)
    .single()
  if (error) throw new Error(`Erro ao enviar mensagem: ${error.message}`)
  return paraMensagem(data as unknown as LinhaMensagem)
}

async function buscarMensagem(id: string): Promise<Mensagem | null> {
  const { data, error } = await supabase
    .from('mensagens')
    .select(COLUNAS)
    .eq('id', id)
    .maybeSingle()
  if (error || !data) return null
  return paraMensagem(data as unknown as LinhaMensagem)
}

/**
 * Chama `aoChegar` para cada mensagem nova do canal, ao vivo (inclusive as suas).
 * Devolve uma função para parar de ouvir; use no "cleanup" do useEffect.
 */
export function ouvirMensagens(
  canalId: string,
  aoChegar: (mensagem: Mensagem) => void
): () => void {
  const assinatura = supabase
    .channel(`mensagens:${canalId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'mensagens', filter: `canal_id=eq.${canalId}` },
      (evento: { new: { id?: string } }) => {
        const id = evento.new.id
        if (!id) return
        // O aviso do tempo real não traz nome/avatar do autor; busca a mensagem completa.
        void buscarMensagem(id).then((mensagem) => {
          if (mensagem) aoChegar(mensagem)
        })
      }
    )
    .subscribe()

  return () => {
    void supabase.removeChannel(assinatura)
  }
}
