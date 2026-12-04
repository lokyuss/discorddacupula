// Etapas 4 e 7 — Chat em tempo real (canais de texto).
// Funções combinadas em docs/COMBINADOS.md. Todas lançam Error com mensagem em
// português; a interface só precisa mostrar error.message.
//
// As mensagens diretas (lib/conversas.ts) usam este mesmo código por baixo.
//
// ATENÇÃO: dependem das políticas de RLS de "mensagens", "reacoes", "perfis" e do
// bucket "anexos" (parte do lokyuss).
import { supabase } from './supabase'
import { apagarArquivos, enviarArquivos, type Anexo } from './anexos'

export type { Anexo }

export type ResumoDeReacao = {
  emoji: string
  quantidade: number
  /** true se você também reagiu com esse emoji (para destacar e para tirar ao clicar). */
  euReagi: boolean
}

export type Mensagem = {
  id: string
  /** Id do canal (ou da conversa, nas mensagens diretas). */
  canalId: string
  conteudo: string
  criadoEm: string // data/hora no formato ISO, ex.: "2026-12-03T23:45:00.000Z"
  /** Quando foi editada pela última vez, ou null se nunca foi. Mostre "(editado)". */
  editadoEm: string | null
  /** null quando a conta do autor foi apagada ("usuário removido"). */
  autor: { id: string; nome: string; avatarUrl: string | null } | null
  anexos: Anexo[]
  reacoes: ResumoDeReacao[]
}

export const LIMITE_PADRAO = 50

// ---------------------------------------------------------------------------
// Código comum a mensagens de canal e diretas (uso interno de lib/)
// ---------------------------------------------------------------------------

export type Onde =
  | { tabela: 'mensagens'; coluna: 'canal_id'; id: string }
  | { tabela: 'mensagens_diretas'; coluna: 'conversa_id'; id: string }

type LinhaMensagem = {
  id: string
  canal_id?: string
  conversa_id?: string
  conteudo: string
  criado_em: string
  editado_em: string | null
  anexos: Anexo[] | null
  autor: { id: string; nome: string; avatar_url: string | null } | null
  reacoes: { emoji: string; usuario_id: string }[] | null
}

function colunas(onde: Onde): string {
  // O "!..._autor_id_fkey" diz ao Supabase qual ligação com perfis usar (a tabela
  // reacoes também liga mensagens a perfis).
  return `id, ${onde.coluna}, conteudo, criado_em, editado_em, anexos, autor:perfis!${onde.tabela}_autor_id_fkey ( id, nome, avatar_url ), reacoes ( emoji, usuario_id )`
}

async function meuId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

export function resumirReacoes(
  lista: { emoji: string; usuario_id: string }[],
  eu: string | null
): ResumoDeReacao[] {
  const porEmoji = new Map<string, ResumoDeReacao>()
  for (const r of lista) {
    const atual = porEmoji.get(r.emoji) ?? { emoji: r.emoji, quantidade: 0, euReagi: false }
    atual.quantidade += 1
    if (r.usuario_id === eu) atual.euReagi = true
    porEmoji.set(r.emoji, atual)
  }
  return Array.from(porEmoji.values())
}

function paraMensagem(linha: LinhaMensagem, eu: string | null): Mensagem {
  return {
    id: linha.id,
    canalId: linha.canal_id ?? linha.conversa_id ?? '',
    conteudo: linha.conteudo,
    criadoEm: linha.criado_em,
    editadoEm: linha.editado_em,
    autor: linha.autor
      ? { id: linha.autor.id, nome: linha.autor.nome, avatarUrl: linha.autor.avatar_url }
      : null,
    anexos: linha.anexos ?? [],
    reacoes: resumirReacoes(linha.reacoes ?? [], eu)
  }
}

export async function _listar(
  onde: Onde,
  opcoes: { antesDe?: string; limite?: number }
): Promise<Mensagem[]> {
  const limite = opcoes.limite ?? LIMITE_PADRAO
  const eu = await meuId()
  // Filtros (eq, lt) precisam vir antes de order/limit no supabase-js.
  let consulta = supabase.from(onde.tabela).select(colunas(onde)).eq(onde.coluna, onde.id)
  if (opcoes.antesDe) consulta = consulta.lt('criado_em', opcoes.antesDe)

  const { data, error } = await consulta.order('criado_em', { ascending: false }).limit(limite)
  if (error) throw new Error(`Erro ao carregar mensagens: ${error.message}`)
  return ((data ?? []) as unknown as LinhaMensagem[]).map((l) => paraMensagem(l, eu)).reverse()
}

export async function _buscar(onde: Onde, mensagemId: string): Promise<Mensagem | null> {
  const eu = await meuId()
  const { data, error } = await supabase
    .from(onde.tabela)
    .select(colunas(onde))
    .eq('id', mensagemId)
    .maybeSingle()
  if (error || !data) return null
  return paraMensagem(data as unknown as LinhaMensagem, eu)
}

export async function _enviar(onde: Onde, texto: string, arquivos: File[]): Promise<Mensagem> {
  const conteudo = texto.trim()
  if (conteudo.length < 1 && arquivos.length === 0) throw new Error('A mensagem está vazia.')
  if (conteudo.length > 2000) throw new Error('A mensagem pode ter no máximo 2000 caracteres.')

  const anexos =
    arquivos.length > 0
      ? await enviarArquivos(
          onde.tabela === 'mensagens' ? { canalId: onde.id } : { conversaId: onde.id },
          arquivos
        )
      : []

  const eu = await meuId()
  const { data, error } = await supabase
    .from(onde.tabela)
    .insert({ [onde.coluna]: onde.id, conteudo, ...(anexos.length > 0 ? { anexos } : {}) })
    .select(colunas(onde))
    .single()
  if (error) {
    await apagarArquivos(anexos)
    throw new Error(`Erro ao enviar mensagem: ${error.message}`)
  }
  return paraMensagem(data as unknown as LinhaMensagem, eu)
}

export async function _editar(onde: Onde, mensagemId: string, texto: string): Promise<Mensagem> {
  const conteudo = texto.trim()
  if (conteudo.length > 2000) throw new Error('A mensagem pode ter no máximo 2000 caracteres.')

  const eu = await meuId()
  const { data, error } = await supabase
    .from(onde.tabela)
    .update({ conteudo })
    .eq('id', mensagemId)
    .select(colunas(onde))
    .maybeSingle()
  if (error) throw new Error(`Erro ao editar: ${error.message}`)
  if (!data) throw new Error('Você só pode editar as suas mensagens.')
  return paraMensagem(data as unknown as LinhaMensagem, eu)
}

export async function _apagar(onde: Onde, mensagemId: string): Promise<void> {
  const { data, error } = await supabase
    .from(onde.tabela)
    .delete()
    .eq('id', mensagemId)
    .select('anexos')
    .maybeSingle()
  if (error) throw new Error(`Erro ao apagar: ${error.message}`)
  if (!data) throw new Error('Você só pode apagar as suas mensagens.')
  await apagarArquivos(((data as { anexos: Anexo[] | null }).anexos ?? []) as Anexo[])
}

export type OuvintesDeMensagens = {
  /** Mensagem nova (inclusive as suas: use o id para não mostrar duas vezes). */
  aoChegar?: (mensagem: Mensagem) => void
  /** Mensagem editada: troque a que está na tela pela nova (mesmo id). */
  aoEditar?: (mensagem: Mensagem) => void
  /** Mensagem apagada: tire da tela se estiver lá. */
  aoApagar?: (mensagemId: string) => void
}

export function _ouvir(onde: Onde, ouvintes: OuvintesDeMensagens): () => void {
  const filtro = `${onde.coluna}=eq.${onde.id}`
  const canal = supabase
    .channel(`${onde.tabela}:${onde.id}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: onde.tabela, filter: filtro },
      (evento: { new: { id?: string } }) => {
        const id = evento.new.id
        if (!id || !ouvintes.aoChegar) return
        // O aviso do tempo real não traz nome/avatar do autor; busca a mensagem completa.
        void _buscar(onde, id).then((m) => m && ouvintes.aoChegar?.(m))
      }
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: onde.tabela, filter: filtro },
      (evento: { new: { id?: string } }) => {
        const id = evento.new.id
        if (!id || !ouvintes.aoEditar) return
        void _buscar(onde, id).then((m) => m && ouvintes.aoEditar?.(m))
      }
    )
    // Remoções não podem ser filtradas no Supabase: chegam todas; a tela ignora ids que não tem.
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: onde.tabela },
      (evento: { old: { id?: string } }) => {
        const id = evento.old.id
        if (id) ouvintes.aoApagar?.(id)
      }
    )
    .subscribe()

  return () => {
    void supabase.removeChannel(canal)
  }
}

// ---------------------------------------------------------------------------
// Funções da interface (canais)
// ---------------------------------------------------------------------------

const noCanal = (canalId: string): Onde => ({ tabela: 'mensagens', coluna: 'canal_id', id: canalId })

/**
 * Histórico do canal, da mais antiga para a mais nova (pronto para mostrar na tela).
 * Para carregar mais ao rolar para cima, passe `antesDe` = `criadoEm` da mensagem mais
 * antiga que já está na tela. Se vier menos que `limite`, acabou o histórico.
 */
export async function listarMensagens(
  canalId: string,
  opcoes: { antesDe?: string; limite?: number } = {}
): Promise<Mensagem[]> {
  return _listar(noCanal(canalId), opcoes)
}

/**
 * Envia uma mensagem (texto e/ou até 10 arquivos de até 25 MB) e devolve ela pronta.
 * Ela também vai chegar por `ouvirMensagens`; use o `id` para não mostrar duas vezes.
 */
export async function enviarMensagem(
  canalId: string,
  texto: string,
  arquivos: File[] = []
): Promise<Mensagem> {
  return _enviar(noCanal(canalId), texto, arquivos)
}

/** Edita o texto de uma mensagem sua. */
export async function editarMensagem(mensagemId: string, texto: string): Promise<Mensagem> {
  return _editar({ tabela: 'mensagens', coluna: 'canal_id', id: '' }, mensagemId, texto)
}

/** Apaga uma mensagem sua (e os arquivos dela). */
export async function apagarMensagem(mensagemId: string): Promise<void> {
  return _apagar({ tabela: 'mensagens', coluna: 'canal_id', id: '' }, mensagemId)
}

/**
 * Mensagens novas, editadas e apagadas do canal, ao vivo.
 * Aceita só uma função (mensagens novas), como antes, ou { aoChegar, aoEditar, aoApagar }.
 * Devolve uma função para parar de ouvir; use no "cleanup" do useEffect.
 */
export function ouvirMensagens(
  canalId: string,
  ouvintes: ((mensagem: Mensagem) => void) | OuvintesDeMensagens
): () => void {
  return _ouvir(
    noCanal(canalId),
    typeof ouvintes === 'function' ? { aoChegar: ouvintes } : ouvintes
  )
}
