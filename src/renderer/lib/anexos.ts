// Etapa 7 — Arquivos e imagens das mensagens (Supabase Storage, bucket "anexos").
// A interface normalmente não chama enviarArquivos direto: basta passar os arquivos
// para enviarMensagem / enviarMensagemDireta. Para MOSTRAR um anexo, use linkDoAnexo.
// ATENÇÃO: depende das políticas do bucket "anexos" (parte do lokyuss).
import { supabase } from './supabase'

export type Anexo = {
  /** Onde o arquivo está no Storage (uso interno). */
  caminho: string
  nome: string
  /** Tipo do arquivo, ex.: "image/png". Use `ehImagem` para decidir se mostra a imagem. */
  tipo: string
  /** Tamanho em bytes. */
  tamanho: number
}

export const LIMITE_POR_ARQUIVO = 25 * 1024 * 1024 // 25 MB
export const MAXIMO_DE_ARQUIVOS = 10

/** true se o anexo é imagem (para mostrar a imagem em vez de um link de download). */
export function ehImagem(anexo: Anexo): boolean {
  return anexo.tipo.startsWith('image/')
}

/** Tamanho fácil de ler, ex.: "2,4 MB". */
export function tamanhoLegivel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

function nomeSeguro(nome: string): string {
  const limpo = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return (limpo || 'arquivo').slice(-80)
}

/**
 * Envia arquivos para a pasta do canal ou da conversa e devolve os anexos.
 * `onde` = { canalId } ou { conversaId }.
 */
export async function enviarArquivos(
  onde: { canalId: string } | { conversaId: string },
  arquivos: File[]
): Promise<Anexo[]> {
  if (arquivos.length > MAXIMO_DE_ARQUIVOS) {
    throw new Error(`Dá para enviar no máximo ${MAXIMO_DE_ARQUIVOS} arquivos por mensagem.`)
  }
  for (const arquivo of arquivos) {
    if (arquivo.size > LIMITE_POR_ARQUIVO) {
      throw new Error(`"${arquivo.name}" passa de 25 MB.`)
    }
  }

  const pasta = 'canalId' in onde ? `canais/${onde.canalId}` : `conversas/${onde.conversaId}`
  const enviados: Anexo[] = []
  try {
    for (const arquivo of arquivos) {
      const caminho = `${pasta}/${crypto.randomUUID()}/${nomeSeguro(arquivo.name)}`
      const { error } = await supabase.storage.from('anexos').upload(caminho, arquivo, {
        contentType: arquivo.type || 'application/octet-stream',
        upsert: false
      })
      if (error) throw new Error(`Não foi possível enviar "${arquivo.name}".`)
      enviados.push({
        caminho,
        nome: arquivo.name,
        tipo: arquivo.type || 'application/octet-stream',
        tamanho: arquivo.size
      })
    }
  } catch (erro) {
    // Se um falhar, apaga os que já subiram para não sobrar lixo.
    await apagarArquivos(enviados)
    throw erro
  }
  return enviados
}

/** Apaga arquivos do Storage (usado ao apagar mensagem). Não lança erro. */
export async function apagarArquivos(anexos: Anexo[]): Promise<void> {
  if (anexos.length === 0) return
  await supabase.storage
    .from('anexos')
    .remove(anexos.map((a) => a.caminho))
    .catch(() => undefined)
}

/** Link temporário (1 hora) para mostrar ou baixar o anexo. */
export async function linkDoAnexo(anexo: Anexo): Promise<string> {
  const { data, error } = await supabase.storage
    .from('anexos')
    .createSignedUrl(anexo.caminho, 60 * 60)
  if (error || !data) throw new Error('Não foi possível abrir o arquivo.')
  return data.signedUrl
}
