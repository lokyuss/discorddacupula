// Etapa 5 — Voz e tela (parte 1: o passe para entrar na sala).
// A conexão de verdade com o LiveKit (microfone, tela, ouvir os outros) entra aqui
// depois, quando o esqueleto do app existir e o "livekit-client" for instalado.
import { supabase } from './supabase'

export type AcessoDaSala = {
  /** Endereço do servidor LiveKit (wss://...). */
  url: string
  /** Passe válido por 1 hora, só para este canal. */
  token: string
}

/** Pede ao Supabase o passe para entrar no canal de voz. Só funciona para membros do servidor. */
export async function pegarAcessoDaSala(canalId: string): Promise<AcessoDaSala> {
  const { data, error } = await supabase.functions.invoke('livekit-token', {
    body: { canalId }
  })

  if (error) {
    // A função devolve { erro: "mensagem em português" }; tenta mostrar essa mensagem.
    let mensagem = 'Não foi possível entrar no canal de voz.'
    const resposta = (error as { context?: unknown }).context
    if (resposta instanceof Response) {
      try {
        const corpo = (await resposta.json()) as { erro?: string }
        if (corpo.erro) mensagem = corpo.erro
      } catch {
        // resposta sem JSON: fica a mensagem padrão
      }
    }
    throw new Error(mensagem)
  }

  const acesso = data as Partial<AcessoDaSala> | null
  if (!acesso?.url || !acesso.token) throw new Error('Resposta inválida do servidor de voz.')
  return { url: acesso.url, token: acesso.token }
}
