// Etapa 6 — Mensagens diretas (DM).
// Dá para conversar com amigos ou com quem está num servidor com você.
// Funciona como o chat dos canais (lib/mensagens.ts), mas numa conversa entre duas pessoas.
// ATENÇÃO: listar, ler e enviar dependem das políticas de "conversas" e
// "mensagens_diretas" (parte do lokyuss). Abrir conversa funciona antes delas.
import { supabase } from './supabase'
import { LIMITE_PADRAO, type Mensagem } from './mensagens'

export type { Mensagem }

export type Conversa = {
  id: string
  /** A outra pessoa da conversa. */
  com: { id: string; nome: string; avatarUrl: string | null }
}

type LinhaPerfil = { id: string; nome: string; avatar_url: string | null }
type LinhaConversa = {
  id: string
  a: LinhaPerfil | null
  b: LinhaPerfil | null
}
type LinhaMensagem = {
  id: string
  conversa_id: string
  conteudo: string
  criado_em: string
  editado_em: string | null
  autor: LinhaPerfil | null
}

const COLUNAS_CONVERSA =
  'id, a:perfis!conversas_usuario_a_fkey ( id, nome, avatar_url ), b:perfis!conversas_usuario_b_fkey ( id, nome, avatar_url )'
const COLUNAS_MENSAGEM =
  'id, conversa_id, conteudo, criado_em, editado_em, autor:perfis ( id, nome, avatar_url )'

async function meuId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Você precisa estar logado.')
  return id
}

function paraConversa(linha: LinhaConversa, eu: string): Conversa | null {
  if (!linha.a || !linha.b) return null
  const outro = linha.a.id === eu ? linha.b : linha.a
  return { id: linha.id, com: { id: outro.id, nome: outro.nome, avatarUrl: outro.avatar_url } }
}

// Mensagem direta usa o mesmo formato de Mensagem do chat; canalId = id da conversa.
function paraMensagem(linha: LinhaMensagem): Mensagem {
  return {
    id: linha.id,
    canalId: linha.conversa_id,
    conteudo: linha.conteudo,
    criadoEm: linha.criado_em,
    editadoEm: linha.editado_em,
    autor: linha.autor
      ? { id: linha.autor.id, nome: linha.autor.nome, avatarUrl: linha.autor.avatar_url }
      : null
  }
}

/** Abre (ou cria) a conversa direta com alguém. */
export async function abrirConversa(usuarioId: string): Promise<Conversa> {
  const eu = await meuId()
  const { data, error } = await supabase.rpc('abrir_conversa', { p_usuario_id: usuarioId })
  if (error) throw new Error(error.message)
  const id = (data as { id: string }).id

  const { data: linha, error: erroBusca } = await supabase
    .from('conversas')
    .select(COLUNAS_CONVERSA)
    .eq('id', id)
    .single()
  if (erroBusca) throw new Error(`Erro ao abrir conversa: ${erroBusca.message}`)
  const conversa = paraConversa(linha as unknown as LinhaConversa, eu)
  if (!conversa) throw new Error('Conversa não encontrada.')
  return conversa
}

/** Suas conversas diretas. */
export async function listarConversas(): Promise<Conversa[]> {
  const eu = await meuId()
  const { data, error } = await supabase
    .from('conversas')
    .select(COLUNAS_CONVERSA)
    .or(`usuario_a.eq.${eu},usuario_b.eq.${eu}`)
    .order('criado_em', { ascending: false })
  if (error) throw new Error(`Erro ao listar conversas: ${error.message}`)
  return ((data ?? []) as unknown as LinhaConversa[])
    .map((linha) => paraConversa(linha, eu))
    .filter((c): c is Conversa => c !== null)
}

/** Histórico da conversa, da mais antiga para a mais nova (igual a listarMensagens). */
export async function listarMensagensDiretas(
  conversaId: string,
  opcoes: { antesDe?: string; limite?: number } = {}
): Promise<Mensagem[]> {
  const limite = opcoes.limite ?? LIMITE_PADRAO
  let consulta = supabase
    .from('mensagens_diretas')
    .select(COLUNAS_MENSAGEM)
    .eq('conversa_id', conversaId)
  if (opcoes.antesDe) consulta = consulta.lt('criado_em', opcoes.antesDe)

  const { data, error } = await consulta.order('criado_em', { ascending: false }).limit(limite)
  if (error) throw new Error(`Erro ao carregar mensagens: ${error.message}`)
  return ((data ?? []) as unknown as LinhaMensagem[]).map(paraMensagem).reverse()
}

/** Envia uma mensagem direta. Ela também chega por `ouvirMensagensDiretas` (use o id para não duplicar). */
export async function enviarMensagemDireta(conversaId: string, texto: string): Promise<Mensagem> {
  const conteudo = texto.trim()
  if (conteudo.length < 1) throw new Error('A mensagem está vazia.')
  if (conteudo.length > 2000) throw new Error('A mensagem pode ter no máximo 2000 caracteres.')

  const { data, error } = await supabase
    .from('mensagens_diretas')
    .insert({ conversa_id: conversaId, conteudo })
    .select(COLUNAS_MENSAGEM)
    .single()
  if (error) throw new Error(`Erro ao enviar mensagem: ${error.message}`)
  return paraMensagem(data as unknown as LinhaMensagem)
}

/** Mensagens novas da conversa, ao vivo. Devolve função para parar de ouvir. */
export function ouvirMensagensDiretas(
  conversaId: string,
  aoChegar: (mensagem: Mensagem) => void
): () => void {
  const canal = supabase
    .channel(`mensagens_diretas:${conversaId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'mensagens_diretas',
        filter: `conversa_id=eq.${conversaId}`
      },
      (evento: { new: { id?: string } }) => {
        const id = evento.new.id
        if (!id) return
        void supabase
          .from('mensagens_diretas')
          .select(COLUNAS_MENSAGEM)
          .eq('id', id)
          .maybeSingle()
          .then(({ data }) => {
            if (data) aoChegar(paraMensagem(data as unknown as LinhaMensagem))
          })
      }
    )
    .subscribe()

  return () => {
    void supabase.removeChannel(canal)
  }
}
